var express = require('express');
var mongoose=require("mongoose")
const bodyParser=require("body-parser")
require("dotenv").config()
const app=express()
app.use(express.urlencoded({ extended: true }))
app.listen(3000,()=>{
    console.log("Server port no.3000 lo run avutondi raji");
})
app.use(express.static(__dirname+"/public"))
app.use(bodyParser.json())
app.get("/",(req,res)=>{
    res.send("Hello Raji")
})
mongoose.connect(process.env.MONGODB_URI)
.then(()=>{console.log("Hey Raj! your backend connected to DataBase");
    // console.log(process);
    // console.log(process.env);
})
var TodoSchema=mongoose.Schema({
    title:String,
    status:Boolean,
    timestamp:Date
})
var TodoModel=mongoose.model("Todos",TodoSchema)

app.post("/addtodo",(req,res)=>{
  var newTodo=new TodoModel({
    title:req.body.ntd,
    status:false,
    timestamp:Date.now()
   })
  newTodo.save()
  .then(()=>{
    TodoModel.find().then((data)=>{
        res.send(data)
    })
  })
})
app.get("/getAlltodos",(req,res)=>{
    TodoModel.find().then((data)=>{
        res.json(data)
    })
})