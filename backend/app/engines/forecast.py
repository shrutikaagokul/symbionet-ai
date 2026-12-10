import math
import numpy as np
from sklearn.linear_model import LinearRegression

def features(t): return [[i,math.sin(2*math.pi*i/12),math.cos(2*math.pi*i/12)] for i in t]
def forecast(rows,horizon=6):
    rows=sorted(rows,key=lambda r:r['month'])
    if len(rows)<18: return {'status':'insufficient_data','required_months':18,'history':rows}
    months=[int(r['month'][:4])*12+int(r['month'][5:7])-1 for r in rows]
    if any(b-a!=1 for a,b in zip(months,months[1:])): return {'status':'insufficient_data','reason':'Monthly series must be contiguous and unique','history':rows}
    n=len(rows); split=n-6; output={}
    for stream in ['supply','demand']:
        y=np.array([r[stream] for r in rows]); train=y[:split]; actual=y[split:]
        model=LinearRegression().fit(features(range(split)),train)
        predictions={'seasonal_naive':np.array([train[(i-12)%len(train)] for i in range(split,n)]),'moving_average':np.full(n-split,np.mean(train[-3:])),'seasonal_regression':np.maximum(0,model.predict(features(range(split,n))))}
        metrics={name:{'mae':float(np.mean(np.abs(p-actual))),'rmse':float(np.sqrt(np.mean((p-actual)**2)))} for name,p in predictions.items()}
        chosen=min(metrics,key=lambda k:metrics[k]['mae'])
        if chosen=='seasonal_regression': future=LinearRegression().fit(features(range(n)),y).predict(features(range(n,n+horizon)))
        elif chosen=='moving_average': future=np.full(horizon,np.mean(y[-3:]))
        else: future=np.array([y[n-12+(i%12)] for i in range(horizon)])
        output[stream]={'model':chosen,'metrics':metrics,'forecast':[max(0,float(v)) for v in future]}
    dates=[]
    for i in range(1,horizon+1):
        year,month=divmod(months[-1]+i,12); dates.append(f'{year:04d}-{month+1:02d}')
    return {'status':'ok','history':rows,'split':split,'test_months':[r['month'] for r in rows[split:]],'series':output,'future':[{'month':m,'supply':output['supply']['forecast'][i],'demand':output['demand']['forecast'][i],'shortage':max(0,output['demand']['forecast'][i]-output['supply']['forecast'][i]),'surplus':max(0,output['supply']['forecast'][i]-output['demand']['forecast'][i])} for i,m in enumerate(dates)],'warning':'Synthetic monthly history. Holdout performance is not real-world accuracy; no calibrated confidence interval.'}
