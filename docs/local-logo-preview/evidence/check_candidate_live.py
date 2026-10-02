import importlib.util, pathlib, sys
root=pathlib.Path(__file__).resolve().parents[3]
spec=importlib.util.spec_from_file_location('existing_live_check',root/'.claude/done/bin/check_live.py')
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
m.BASE='http://127.0.0.1:8882'
original_get=m.get
m.get=lambda p,limit=None: original_get('/trade-hall/' if p=='/' else p,limit)
print('Candidate target:',m.BASE,'root route mapped to /trade-hall/; assertions unchanged')
sys.exit(m.main(sys.argv[1]))

