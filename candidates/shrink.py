# Turn raw downloads into review copies: max 1600 px, JPEG q84, original size recorded.
import json, pathlib
from PIL import Image, ImageOps
d = pathlib.Path(__file__).parent
res = json.loads((d / 'result.json').read_text())
for cid, r in res.items():
    if not r.get('ok') or not r.get('raw'): continue
    src = d / r['raw']
    out = d / 'img' / (pathlib.Path(r['raw']).relative_to('raw').with_suffix('.jpg'))
    out.parent.mkdir(parents=True, exist_ok=True)
    try:
        im = Image.open(src); im = ImageOps.exif_transpose(im)
        r['width'], r['height'] = im.size
        if im.mode in ('RGBA', 'LA', 'P'):
            im = im.convert('RGBA'); bg = Image.new('RGB', im.size, 'white'); bg.paste(im, mask=im.split()[-1]); im = bg
        else: im = im.convert('RGB')
        im.thumbnail((1600, 1600), Image.LANCZOS)
        im.save(out, 'JPEG', quality=84, optimize=True, progressive=True)
        r['img'] = str(out.relative_to(d)); del r['raw']; src.unlink()
    except Exception as e:
        r['ok'] = False; r['error'] = 'unreadable: ' + str(e); r.pop('raw', None); src.unlink(missing_ok=True)
(d / 'result.json').write_text(json.dumps(res, indent=1))
import shutil; shutil.rmtree(d / 'raw', ignore_errors=True)
print('review copies', sum(1 for r in res.values() if r.get('img')))
