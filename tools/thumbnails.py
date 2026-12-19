import pathlib
import re

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SIZES = '(max-width: 700px) 46vw, (max-width: 1100px) 31vw, 24vw'
IMAGE_TAG = re.compile(r'<img([^>]*?)src="(/pics/[^"]+\.webp)"([^>]*?)>')


def thumbnail_width(width):
    if width > 760:
        return 640
    if width > 500:
        return 480
    return None


def create_thumbnails():
    created = 0

    for image_path in sorted(ROOT.glob('pics/**/*.webp')):
        if re.search(r'-\d{3}$', image_path.stem):
            continue

        with Image.open(image_path) as image:
            width, height = image.size
            target = thumbnail_width(width)
            if not target:
                continue

            thumb_path = image_path.with_name('%s-%d.webp' % (image_path.stem, target))
            if thumb_path.exists():
                continue

            resized = image.convert('RGB').resize((target, round(height * target / width)), Image.LANCZOS)
            resized.save(thumb_path, 'WEBP', quality=80, method=6)
            created += 1

    print('Vorschaubilder erzeugt: %d' % created)


def add_srcset():
    for page in sorted(ROOT.glob('*.html')) + sorted(ROOT.glob('*/index.html')):
        text = page.read_text(encoding='utf-8')
        counter = {'count': 0}

        def replace(match):
            before, src, after = match.group(1), match.group(2), match.group(3)
            if 'srcset' in before + after:
                return match.group(0)

            original = ROOT / src.lstrip('/')
            thumbs = sorted(original.parent.glob(original.stem + '-[0-9][0-9][0-9].webp'))
            if not thumbs:
                return match.group(0)

            thumb = thumbs[0]
            thumb_width = int(thumb.stem.split('-')[-1])
            with Image.open(original) as image:
                full_width = image.size[0]

            attributes = before + after
            if 'decoding' not in attributes:
                attributes += ' decoding="async"'

            thumb_src = src.replace(original.name, thumb.name)
            counter['count'] += 1
            return ('<img%s src="%s" srcset="%s %dw, %s %dw" sizes="%s"%s>'
                    % (before, thumb_src, thumb_src, thumb_width, src, full_width, SIZES, attributes))

        updated = IMAGE_TAG.sub(replace, text)
        if counter['count']:
            page.write_text(updated, encoding='utf-8')
            print('%s: %d Bilder' % (page.relative_to(ROOT), counter['count']))


create_thumbnails()
add_srcset()
