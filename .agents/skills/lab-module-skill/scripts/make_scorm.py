"""Package a lab folder as SCORM 1.2 for the Ajyal platform (everything under res/).
Usage: python make_scorm.py <site_dir> <out.zip> "<lesson title>" """
import os, sys, zipfile
site, out, title = sys.argv[1:4]
files = sorted(os.path.relpath(os.path.join(r, x), site).replace(os.sep, '/') for r, d, f in os.walk(site) for x in f)
fx = '\n'.join(f'      <file href="res/{p}"/>' for p in files)
man = f'''<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="lab_{abs(hash(title))}" version="1.0" xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2" xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2">
  <metadata><schema>ADL SCORM</schema><schemaversion>1.2</schemaversion></metadata>
  <organizations default="org1"><organization identifier="org1"><title>{title}</title>
    <item identifier="item1" identifierref="res1" isvisible="true"><title>{title}</title></item></organization></organizations>
  <resources><resource identifier="res1" type="webcontent" adlcp:scormtype="sco" href="res/index.html">
{fx}
  </resource></resources>
</manifest>
'''
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('imsmanifest.xml', man)
    for p in files: z.write(os.path.join(site, p), 'res/' + p)
print(out, len(files), 'files')
