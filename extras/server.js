const express=require("express");
const app=express();
const cookieParser=require("cookie-parser");

app.use(cookieParser());

app.get("/getcookies",(req,res)=>{
    res.cookie("greet","hello");
    res.cookie("madeIn","India");
    res.send("sent u some cookies");
})

app.get("/",(req,res)=>{
    console.dir(req.cookies);
    res.send("Hi I am root");
})

app.listen(3000,()=>{
    console.log("server is listening to 3000");
})