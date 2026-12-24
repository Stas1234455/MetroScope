"""MetroScope. Запуск из корня проекта: python scripts/prepare.py [путь к CSV или ZIP]."""
# %% Получение версии 27 и проверка целостности
import hashlib, io, json, sys, zipfile, urllib.request
from pathlib import Path
import pandas as pd
import numpy as np

CSV = "Melbourne_housing_FULL.csv"
URL = "https://api.kaggle.com/v1/datasets/download/anthonypino/melbourne-housing-market"
SHA = "b0431746ca49a2131ade9a9ce4a7bb2b38bd670bf11981dd62f8e19c0ed660ac"
OUT = Path("data")
OUT.mkdir(exist_ok=True)
def source(path=None):
    if path:
        raw = Path(path).read_bytes()
    else:
        try:
            raw = urllib.request.urlopen(URL, timeout=75).read()
            if not raw.startswith(b"PK"):
                raise ValueError("Ожидался архив Kaggle")
        except Exception as exc:
            if "google.colab" not in sys.modules:
                raise RuntimeError("Загрузите архив Kaggle и передайте путь к нему.") from exc
            from google.colab import files
            print("Выберите скачанный архив Kaggle или файл", CSV)
            raw = next(iter(files.upload().values()))
    if raw.startswith(b'PK'):
        raw = zipfile.ZipFile(io.BytesIO(raw)).read(CSV)
    if hashlib.sha256(raw).hexdigest() != SHA:
        raise ValueError("Изменилось содержимое CSV. Нужна версия 27 набора Tony Pino.")
    return raw
path = sys.argv[1] if __name__ == "__main__" and "__file__" in globals() and len(sys.argv)>1 else None
raw = source(path)
df = pd.read_csv(io.BytesIO(raw))
print("Размер CSV, число строк и полей", len(raw), *df.shape)
print(df.isna().sum().to_string())
print(df.groupby("Method").Price.agg(["size","count"]).to_string())

# %% Удаление дублей, единый календарь и граница цены
audit = dict(rows=len(df), duplicates=int(df.duplicated().sum()), missing=int(df.Price.isna().sum()))
x = df.drop_duplicates().copy()
audit["missingAfterDedup"] = int(x.Price.isna().sum())
x["Date"] = pd.to_datetime(x.Date,format="%d/%m/%Y",errors="raise")
x["Suburb"] = x.Suburb.str.strip()
x = x.loc[x.Price.gt(0)].copy()
audit.update(priced=len(x), beforeMedian=float(x.Price.median()), beforeMean=float(x.Price.mean()))
cap = round(x.Price.quantile(.99,interpolation="linear"),2)
audit.update(p99=float(cap), removed=int(x.Price.gt(cap).sum()))
x = x.loc[x.Price.le(cap)].copy()
x["Price"] = x.Price.astype(int)
x["q"] = x.Date.dt.to_period("Q").astype(str)
x["Regionname"] = x.Regionname.fillna(x.groupby("Suburb").Regionname.transform("first")).fillna("Unknown")
x.loc[x.BuildingArea.le(0),"BuildingArea"] = np.nan
print("Число строк по кодам после отсечения", x.Method.value_counts().to_dict())
print("Все цены после очистки",len(x),x.Price.median(),x.Price.mean())

# %% Разделение всех ценовых наблюдений и состоявшихся продаж
# PI и VB — результаты торгов без подтверждения сделки.
y = x.loc[x.Method.isin(["S","SP","SA"])].copy()
periods = list(pd.period_range(x.Date.min(),x.Date.max(),freq="Q").astype(str))
def value(n):
    return None if pd.isna(n) else round(float(n),2)
def median(g,key="Price"):
    return value(g[key].dropna().median()) if g[key].notna().any() else None
def summary(g):
    return {"n":len(g),"median":median(g),"mean":value(g.Price.mean())}
def grouped(g,key):
    return {str(name):summary(z) for name,z in g.groupby(key,sort=True)}
def pair(g):
    return {**summary(g[g.index.isin(y.index)]),"all":summary(g)}
audit.update(kept=len(x),sales=len(y),noGeo=int(y.Lattitude.isna().sum()),
             noArea=int(y.BuildingArea.isna().sum()),period=[x.Date.min().date().isoformat(),x.Date.max().date().isoformat()])
regions={"audit":audit,"total":pair(x),"regions":{k:pair(g) for k,g in x.groupby("Regionname")}}
print(regions["total"], audit)

# %% Кварталы и типы по каждому району. Пустой квартал остается null
def district(name,g):
    s = g[g.index.isin(y.index)]
    qs = grouped(s,"q")
    allqs = grouped(g,"q")
    return {"name":name, "region":g.Regionname.iloc[0], **pair(g),
            "distance":median(s,"Distance"),"types":grouped(s,"Type"),"allTypes":grouped(g,"Type"),
            "quarters":[qs.get(p,{}).get("median") for p in periods],
            "counts":[qs.get(p,{}).get("n",0) for p in periods],
            "allQuarters":[allqs.get(p,{}).get("median") for p in periods]}
suburbs={"periods":periods,"rows":[district(k,g) for k,g in x.groupby("Suburb")]}
eligible=[d for d in suburbs["rows"] if d["n"]>=10]
print("Районов всего и в каталоге",len(suburbs["rows"]),len(eligible))
print("Первые по медиане",[(r['name'],r['median'],r['n']) for r in sorted(eligible,key=lambda v:-v['median'])[:3]])

# %% Расстояния и число комнат. В каждом интервале считаются оба ряда
def factors_for(g):
    valid=g[g.Distance.notna()]
    bins = pd.cut(valid.Distance, [0,5,10,15,20,30,np.inf],right=False,labels=["0–<5","5–<10","10–<15","15–<20","20–<30","30+"])
    rooms=g.Rooms.map(lambda n:str(n) if n<5 else "5+")
    return {"bands":{str(k):summary(t) for k,t in valid.groupby(bins,observed=True,sort=True)},
            "types":grouped(g,"Type"),"rooms":{k:grouped(t,"Type") for k,t in g.groupby(rooms)}}
factors={**factors_for(y),"all":factors_for(x)}
print("Интервалы",factors['bands'])
print("Типы",factors['types'])

# %% Воспроизводимая выборка и обезличивание
sample=y.sample(n=2500,random_state=301).sort_index()
sales=[]
for i,row in sample.iterrows():
    sales.append({"id":int(i)+1,"name":row.Suburb,"type":row.Type,"rooms":int(row.Rooms),
                  "price":int(row.Price),"date":row.Date.date().isoformat(),"method":row.Method,
                  "km":value(row.Distance),"area":value(row.BuildingArea),
                  "lat":None if pd.isna(row.Lattitude) else round(row.Lattitude,3),
                  "lon":None if pd.isna(row.Longtitude) else round(row.Longtitude,3)})
print("Точек с координатами",sample.Lattitude.count(),"площадей",sample.BuildingArea.count())
print("Цена, минимум и максимум",sample.Price.min(),sample.Price.max())

# %% Контрольные равенства и экспорт
assert len(sales)==len({s["id"] for s in sales})==2500
assert sum(i["n"] for i in suburbs["rows"])==sum(i["n"] for i in regions["regions"].values())==len(y)
assert sum(i["all"]["n"] for i in suburbs["rows"])==len(x)
assert all(sum(d["counts"])==d["n"] for d in suburbs["rows"])
assert all("Address" not in d and d['price']<=cap and d['price']>0 for d in sales)
for name,obj in [("regions",regions),("suburbs",suburbs),("factors",factors),("sales",sales)]:
    dest=OUT/(name+".json")
    dest.write_text(json.dumps(obj,ensure_ascii=False,allow_nan=False,separators=(",",":")),encoding="utf-8")
    assert dest.stat().st_size<=2_000_000
    print(dest,dest.stat().st_size,"байт")
