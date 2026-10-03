import ast,pathlib,subprocess
root=pathlib.Path(__file__).resolve().parents[2]
for f in(root/'tools/coastal').glob('*.py'):ast.parse(f.read_text())
print('Python parse PASS')
html=(root/'coastal-review.html').read_text()
src=html.split('<script type="module">')[1].split('</script>')[0]
temp=root/'tools/coastal/review-syntax.mjs'
temp.write_text(src)
try:subprocess.run(['node','--check',str(temp)],check=True)
finally:temp.unlink()
print('Viewer module syntax PASS. No TypeScript/type-check command in this plain JS project.')
