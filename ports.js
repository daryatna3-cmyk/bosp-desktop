const http=require('http');
let left=21;
for(let p=3100;p<=3120;p++){
 const req=http.get({host:'127.0.0.1',port:p,path:'/healthz',timeout:500},res=>{console.log(p,res.statusCode);res.resume();done();});
 req.on('error',()=>done());req.on('timeout',()=>{req.destroy();done();});
 function done(){if(--left===0)process.exit(0);}
}
