/* Math.hypot for 2 and 3 numbers, worked out as V8 works it out (the largest magnitude, each number scaled by it,
   Kahan's compensated sum, the root times the largest), so the very same bits, without the array V8 makes for the
   arguments on every call. These are the physics' own (hd/40_physics.js hyp2, hyp3), copied here for the ground the
   physics asks about tens of thousands of times a second. tools/groundcheck.mjs holds them to Math.hypot. */
export function hyp2(a,b){let nan=false,mx=0,x=0,y=0;
  if(a!==a)nan=true;else{x=Math.abs(a);if(x>mx)mx=x;}
  if(b!==b)nan=true;else{y=Math.abs(b);if(y>mx)mx=y;}
  if(mx===Infinity)return Infinity;if(nan)return NaN;if(mx===0)return 0;
  let s=0,c=0,n,u,p;
  n=x/mx;u=n*n-c;p=s+u;c=(p-s)-u;s=p;
  n=y/mx;u=n*n-c;p=s+u;c=(p-s)-u;s=p;
  return Math.sqrt(s)*mx;}
export function hyp3(a,b,d){let nan=false,mx=0,x=0,y=0,z=0;
  if(a!==a)nan=true;else{x=Math.abs(a);if(x>mx)mx=x;}
  if(b!==b)nan=true;else{y=Math.abs(b);if(y>mx)mx=y;}
  if(d!==d)nan=true;else{z=Math.abs(d);if(z>mx)mx=z;}
  if(mx===Infinity)return Infinity;if(nan)return NaN;if(mx===0)return 0;
  let s=0,c=0,n,u,p;
  n=x/mx;u=n*n-c;p=s+u;c=(p-s)-u;s=p;
  n=y/mx;u=n*n-c;p=s+u;c=(p-s)-u;s=p;
  n=z/mx;u=n*n-c;p=s+u;c=(p-s)-u;s=p;
  return Math.sqrt(s)*mx;}
