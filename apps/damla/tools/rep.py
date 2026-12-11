import re,sys
def rep(n, new, path='src/levels.js'):
    l=open(path).read()
    starts=[m.start() for m in re.finditer(r"\n  \{ w: ", l)]
    a=starts[n-1]+1
    b=starts[n]+1 if n < len(starts) else l.index("\n];\nLEVELS")+1
    l=l[:a]+new.strip('\n')+"\n"+l[b:]
    open(path,'w').write(l)
