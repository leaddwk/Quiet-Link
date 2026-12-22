from pathlib import Path
import json,zipfile,shutil,os
from PIL import Image,ImageDraw
os.chdir(Path(__file__).parent)
for target in ('chrome','firefox'):
    folder=Path(target)
    folder.mkdir(exist_ok=True)
    icons={str(n):f'{n}.png' for n in (16,32,48,128)}
    files=['popup.html','ui.css','popup.js','rules.js','worker.js','manifest.json',*icons.values()]
    for name in files[:4]: shutil.copyfile(name,folder/name)
    for n in map(int,icons):
        icon=Image.new('RGBA',(512,512))
        draw=ImageDraw.Draw(icon)
        draw.rounded_rectangle((0,0,511,511),112,fill='#112944')
        draw.arc((80,72,411,403),0,360,fill='#76ead0',width=66)
        draw.line((275,272,413,410),fill='white',width=60)
        icon.resize((n,n),Image.Resampling.LANCZOS).save(folder/icons[str(n)])
    manifest=dict(manifest_version=3,name='Quiet Link',version='1.0.1',
        description='추적 매개변수와 외부 클릭 추적을 차단하고 요청 헤더에 포함되는 기기 정보, 언어, 방문 출처를 제어합니다.',
        icons=icons,action=dict(default_popup='popup.html',default_title='Quiet Link',default_icon=icons),
        permissions=['storage','declarativeNetRequestWithHostAccess'],
        host_permissions=['https://*/*','http://*/*'])
    worker=Path('worker.js').read_text(encoding='utf8')
    if target=='chrome':
        manifest.update(background=dict(service_worker='worker.js'),minimum_chrome_version='120')
        worker="importScripts('rules.js');\n"+worker
    else:
        manifest.update(background=dict(scripts=['rules.js','worker.js']),
            browser_specific_settings=dict(gecko=dict(id='{7b3f2c68-0261-46be-bd92-8fbbedb5365e}',strict_min_version='140.0',data_collection_permissions=dict(required=['none'])),
                                           gecko_android=dict(strict_min_version='142.0')))
    (folder/'worker.js').write_text(worker,encoding='utf8')
    (folder/'manifest.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False),encoding='utf8')
    path=f'quiet-link-{target}.zip'
    with zipfile.ZipFile(path,'w',zipfile.ZIP_DEFLATED) as z:
        for f in files:z.write(folder/f,f)
    with zipfile.ZipFile(path) as z:
        assert not z.testzip() and 'manifest.json' in z.namelist()
    print(path)
