"""Only for website UI captures: never install in a production source tree.
Requires exact clean QA worktree, original files backed up independently.
All records remain sample=true and app release guard remains in place."""
from pathlib import Path
import datetime,json,sys,shutil
app=Path(sys.argv[1]); site=Path(sys.argv[2]); source=Path(sys.argv[3]); asset_root=Path(sys.argv[4])
rows=json.loads((site/'qa/church-photo-facts.json').read_text())
coords={
 'tan-dinh':(10.78835,106.69066,'https://www.openstreetmap.org/way/60118189'),
 'cho-dui':(10.76861,106.68896,'https://www.openstreetmap.org/way/907280822'),
 'cho-quan':(10.7575,106.6816667,'https://www.wikidata.org/wiki/Q10800884'),
 'da-minh':(10.79396,106.66950,'https://www.openstreetmap.org/way/371278740'),
 'duc-ba':(10.77977,106.69906,'https://www.openstreetmap.org/way/801950766')}
fixture={'schema':'churches.v1','sample':True,'note':'REVIEW ONLY. Verified institutional names/addresses/photos; map point not an entrance. No verified schedules or distance; distanceKm zero is unused sentinel. OSM/Wikidata sources in website/qa. No production approval.',
'coverage':{'sample':True,'coveredAreasVi':['Thành phố Hồ Chí Minh'],'noticeVi':'Danh sách minh họa từ nguồn Tổng Giáo phận Sài Gòn; giờ lễ chưa xác minh.'},
'places':[{'id':'place-hcm','sample':True,'nameVi':'Thành phố Hồ Chí Minh','parentVi':None,'legacyAliases':['TP HCM','Sai Gon','Sài Gòn'],'recent':False}],'items':[]}
dest=app/'assets/photos/review-churches';dest.mkdir(exist_ok=True)
p=app/'src/data/hooks/pictures.ts';pictures=p.read_text()
items=[]
for row in rows:
 k=row['key'];lat,lng,url=coords[k];row['coordinate_source']=url;row['coords']=[lat,lng]
 shutil.copy2(asset_root/f'{k}.jpg',dest/f'{k}.jpg')
 items.append("  ['review-churches/"+k+"', require('../../../assets/photos/review-churches/"+k+".jpg')],")
 fixture['items'].append({'id':'church-review-'+k,'sample':True,'timesAreSample':True,
 'nameVi':'Giáo xứ '+row['name'],'patronVi':None,'addressVi':row['address']+', TP.HCM','wardVi':'','provinceVi':'Thành phố Hồ Chí Minh','dioceseId':'diocese-hcm','phone':None,'photoAsset':'review-churches/'+k,'patronAvatarAsset':None,'distanceKm':0,'distanceLabelVi':'','coords':{'lat':lat,'lng':lng,'sample':True},'timezone':'Asia/Ho_Chi_Minh','scheduleStatus':'missing','verifiedOn':None,'verifiedLabelVi':'Chưa xác minh giờ lễ','nextMassTime':None,'nextMassIsUrgent':False,'schedules':[],'sourceId':'source-churches-sample'})
(site/'qa/church-photo-facts.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
p.write_text(pictures.replace('const pictures = new Map<string, number>([','const pictures = new Map<string, number>([\n'+'\n'.join(items)))
(app/'src/data/sample/churches.json').write_text(json.dumps(fixture,ensure_ascii=False,indent=2)+'\n')
# Replace only January facts, no scripture or fake labels; maintain explicit review-only data.
path=app/'src/data/sample/days.json';days=json.loads(path.read_text()); old={x['date']:x for x in days['items']}
fact=json.loads(source.read_text());wday=['Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy','Chúa Nhật'];short=['T2','T3','T4','T5','T6','T7','CN']
names={'mary-mother-of-god':'Thánh Maria, Mẹ Thiên Chúa','basil-gregory':'Thánh Basiliô Cả và Thánh Grêgôriô Nadien','epiphany':'Chúa Hiển Linh','after-epiphany':'Sau lễ Hiển Linh','baptism-of-the-lord':'Chúa Giêsu chịu phép rửa','ordinary-week-1':'Tuần I Thường Niên','ordinary-sunday-2':'Chúa Nhật II Thường Niên','ordinary-week-2':'Tuần II Thường Niên','agnes':'Thánh Anê','ordinary-sunday-3':'Chúa Nhật III Thường Niên','conversion-of-paul':'Thánh Phaolô Tông đồ trở lại','timothy-and-titus':'Thánh Timôthê và Titô','ordinary-week-3':'Tuần III Thường Niên','thomas-aquinas':'Thánh Tôma Aquinô','ordinary-sunday-4':'Chúa Nhật IV Thường Niên'}
ranks={'solemnity':'Lễ trọng','feast':'Lễ kính','memorial':'Lễ nhớ','optional_memorial':'Lễ nhớ tự do'};colors={'white':'trắng','red':'đỏ','green':'xanh','purple':'tím','rose':'hồng','black':'đen'}
for f in fact['items']:
 dt=datetime.date.fromisoformat(f['date']); w=dt.weekday(); d=old.get(f['date'],{}).copy(); rank=f['observed_rank'];color=f['observed_color']; key=f['celebration_id']
 title=names[key] if key not in ('after-epiphany','ordinary-week-1','ordinary-week-2','ordinary-week-3') else f'{wday[w]} · {names[key]}'
 rank=rank if rank in ranks else None
 d.update(id='day-'+f['date'],sample=True,date=f['date'],weekdayVi=wday[w],weekdayShortVi=short[w],dayOfMonth=dt.day,month=dt.month,year=dt.year,civilDateLabelVi=f'{wday[w]}, {dt.day} tháng {dt.month}',lunarDateLabelVi=f'{f["lunar_day"]} tháng {f["lunar_month"]} âm',titleVi=title,titleEn=None,subtitleVi=None,rank=rank,rankLabelVi=ranks.get(rank),season=f['season'],vestmentColor=color,vestmentLabelVi='Áo lễ '+colors[color] if color in colors else None,obligation=None,isGreatFeast=rank=='solemnity',thumbAsset=d.get('thumbAsset'),heroAsset=d.get('heroAsset') or ('seasons/giang-sinh-standin' if f['season']=='christmas' else None),readingSetId=d.get('readingSetId'),sourceId='source-calendar-sample',hasData=True,check='check')
 old[f['date']]=d
days['note']='REVIEW ONLY: January facts from '+fact['source_url']+'; not approved for production, unknown/conflicting rank and color remain unset. No protected text.'
days['items']=sorted(old.values(),key=lambda r:r['date'])
path.write_text(json.dumps(days,ensure_ascii=False,indent=2)+'\n')
