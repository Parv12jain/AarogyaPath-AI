import csv, json, random
from pathlib import Path

DATA = Path(__file__).parent / 'data'
DATA.mkdir(exist_ok=True)
rng = random.Random(42)

def save(name, rows):
    with (DATA / f'{name}.csv').open('w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]))
        w.writeheader(); w.writerows(rows)
    print(name, len(rows))

cities = {'Sagar':(23.8388,78.7378), 'Bhopal':(23.2599,77.4126), 'Indore':(22.7196,75.8577), 'Jabalpur':(23.1815,79.9864)}
# Fictional procedure prices and stay assumptions, not clinical guidance.
catalog = [
('Gallbladder surgery','General Surgery',25000,2),('Appendectomy','General Surgery',22000,2),('Hernia repair','General Surgery',24000,2),('Cataract surgery','Ophthalmology',12000,0),('Knee replacement','Orthopedics',110000,4),('Hip replacement','Orthopedics',120000,4),('Fracture fixation','Orthopedics',35000,3),('Angioplasty','Cardiology',100000,3),('Coronary angiography','Cardiology',18000,1),('Dialysis session','Nephrology',2500,0),('Kidney stone procedure','Urology',35000,2),('TURP','Urology',40000,3),('Endoscopy','Gastroenterology',4500,0),('Colonoscopy','Gastroenterology',6500,0),('Tonsillectomy','ENT',18000,1),('Septoplasty','ENT',22000,1),('Root canal','Dentistry',4500,0),('Dental extraction','Dentistry',1500,0),('Hysterectomy','Gynecology',45000,3),('Physiotherapy session','Physiotherapy',600,0)]
treatments = [dict(treatment_id=i,name=n,specialty=s,base_cost=c,stay_days=d,source_type='synthetic') for i,(n,s,c,d) in enumerate(catalog,1)]
specialties=sorted({t['specialty'] for t in treatments})
hospitals=[]
for city,(lat,lon) in cities.items():
    for j in range(12):
        category=['government','private','trust'][j%3]
        hospitals.append(dict(hospital_id=len(hospitals)+1,name=f'Demo {city} Facility {j+1:02}',city=city,category=category,latitude=round(lat+rng.uniform(-.045,.045),6),longitude=round(lon+rng.uniform(-.045,.045),6),specialties='|'.join(specialties if j<3 else rng.sample(specialties,5)),source_type='synthetic'))
prices=[]
for h in hospitals:
    for t in treatments:
        if t['specialty'] not in h['specialties'].split('|'): continue
        factor={'government':.65,'private':1.25,'trust':.85}[h['category']]*rng.uniform(.85,1.15)
        for room,rate in [('general',800),('semi_private',1800),('private',3500)]:
            if not t['stay_days'] and room!='general': continue
            p=dict(hospital_id=h['hospital_id'],treatment_id=t['treatment_id'],room_category=room,consultation=round(500*factor),diagnostics=round(t['base_cost']*.12*factor),procedure=round(t['base_cost']*factor),medicines=round(t['base_cost']*.08*factor),room_cost=round(rate*t['stay_days']*factor),follow_up=round(400*factor),source_type='synthetic')
            prices.append(p)
tests=['CBC','Blood glucose','HbA1c','Lipid profile','Liver function','Kidney function','TSH','Urine routine','ECG','Echocardiogram','Chest X-ray','Ultrasound abdomen','CT head','MRI brain','Vitamin D','Vitamin B12','Iron profile','CRP','ESR','PT INR','Electrolytes','Blood group','Pulmonary function','Creatinine','Urea']
diagnostics=[dict(diagnostic_id=i,name=n,reference_cost=rng.randrange(150,2500,50) if n not in ('MRI brain','CT head') else rng.randrange(2500,7000,100),source_type='synthetic') for i,n in enumerate(tests,1)]
training=[]
for i in range(5000):
    p=rng.choice(prices); h=hospitals[p['hospital_id']-1]; t=treatments[p['treatment_id']-1]
    total=sum(p[k] for k in ['consultation','diagnostics','procedure','medicines','room_cost','follow_up'])
    training.append(dict(city=h['city'],hospital_category=h['category'],treatment=t['name'],room_category=p['room_category'],stay_days=t['stay_days'],total_cost=round(total*rng.uniform(.85,1.15)),source_type='synthetic'))
for name,rows in [('hospitals',hospitals),('treatments',treatments),('diagnostics',diagnostics),('hospital_pricing',prices),('training_data',training)]: save(name,rows)
schemes=[dict(scheme_id=1,name='Ayushman Bharat PM-JAY',official_url='https://pmjay.gov.in/',verification_required=True),dict(scheme_id=2,name='Central Government Health Scheme (CGHS)',official_url='https://cghs.gov.in/',verification_required=True)]
(DATA/'schemes.json').write_text(json.dumps(schemes,indent=2),encoding='utf-8')
