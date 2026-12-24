(* Christmas with Cantor. Run in a fresh Wolfram Language kernel.
   Expected: four zeros, two closed intervals, four closed intervals,
   a zero boundary residual, then rational and numerical safety checks. *)
Clear[z,v,a,h,t,m,u,b,p,y,s,x,k,bounds,critical,checks];
y=v+(z-v) Exp[a t];
checks={Simplify[D[y,t]-a(y-v)], Simplify[(y/.t->0)-z], Simplify[(y/.t->Log[m]/a)-(m z-(m-1)v)],Simplify[(y/.{a->Log[3],t->1})-(3 z-2 v)]};
bounds={Reduce[0<=3 z<=1,z,Reals],Reduce[0<=3 z-2<=1,z,Reals]};
k=Nest[Join[#/3,(#+2)/3]&,{{0,1}},2];
critical=Simplify[1-3/4 Exp[Log[3] Log[4/3]/Log[3]]];
s[x_,0]:=Boole[0<=x<=1];
s[x_,n_]:=If[0<=x<=1,Max[19/20 s[3x,n-1]+s[3x-2,n-1]/20,19/20 s[3x-2,n-1]+s[3x,n-1]/20],0];
{checks,bounds,k,critical,Table[s[x,6],{x,{0,1/4,1/3,1/2,2/3,3/4,1}}],N[(19/20)^6,12],N[2+Log[4/3]/Log[3],12]}
