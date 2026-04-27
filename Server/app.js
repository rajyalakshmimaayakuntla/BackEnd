var express =require("express")
var fs=require("fs");
var cookieParser=require("cookie-parser")
var session=require("express-session");
const { json } = require("react-router-dom");
var app=express()
var count=0;
var todos=["Go to goa","Meet Smrithi"]
app.use(express.static("public"))
app.use(cookieParser())
app.use(session({
    secret:"mysecretkey"
}))
app.listen(3000,()=>{
    console.log("Server start ayindi Raji");
})
app.get("/",(req,res)=>{
    res.send("Your Server is Ready")
})
app.get("/add/:x/:y",(req,res)=>{
    res.send((+req.params.x)+(+req.params.y))
})
app.get("/sum",(req,res)=>{
    var fd=fs.readFileSync(__dirname+"/users.txt")
    var data=JSON.parse(fd.toString())
   var u= data.find((user)=>{
       return user.username==req.query.un && user.password==req.query.pswrd
    })
    if(u){
        console.log("Correct User");
        res.json({result:(+req.query.x)+(+req.query.y)})
    }
    else{
        console.log("Incorrect User");
        res.json({redirect:true})
    }
})
app.get("/Counter",(req,res)=>{
    res.json(count)
})
app.get("/Dec",(req,res)=>{
    res.json(--count)
})
app.get("/Inc",(req,res)=>{
    res.json(++count)
})
app.get("/submit",(req,res)=>{
    var x=+req.query.a
    var y=+req.query.b
    var sum=x+y
    res.json(sum)
})
app.get("/todoslist",(req,res)=>{
    todos.push(req.query.todo)
    res.json(todos)
})
// app.get("/issueform",(req,res)=>{
//     var r=req.query.i
//     res.json(r)
// })
app.get("/todos",(req,res)=>{
    res.json(todos)
})
app.get("/issueform",(req,res)=>{
   var fd=fs.readFileSync(__dirname+"/data.txt").toString()
   var arr=JSON.parse(fd) 
   var obj={
    "issue":req.query.i,
    "remarks":req.query.r,
    "status":"Pending..."
   }
   arr.push(obj)
   fs.writeFileSync(__dirname+"/data.txt",JSON.stringify(arr))
   res.json(arr)
})
app.get("/getAllissues",(req,res)=>{
    fs.readFile(__dirname+"/data.txt",(err,data)=>{
        res.json(JSON.parse(data.toString()));
    })
})
app.delete("/deleteissue/:id",(req,res)=>{
    var i=req.params.id
    fs.readFile(__dirname+"/data.txt",(err,data)=>{
       var fd= JSON.parse(data.toString())
        fd.splice(i,1)
        fs.writeFile(__dirname+"/data.txt",JSON.stringify(fd),(err)=>{
            res.json({message:"Deleted"})
        })
    })
})
app.patch("/updateissue",(req,res)=>{
    var i=+req.query.id
    fs.readFile(__dirname+"/data.txt",(err,data)=>{
    var fd=JSON.parse(data.toString())
    fd[i].status="Processing..."
    fs.writeFile(__dirname+"/data.txt",JSON.stringify(fd),(err)=>{
        res.json({message:"Updated"})
    })
    })
})
app.patch("/closeissue",(req,res)=>{
    var i=+req.query.id
    var data=fs.readFileSync(__dirname+"/data.txt")
    var fd=JSON.parse(data.toString())
    fd[i].status="Completed"
    fs.writeFileSync(__dirname+"/data.txt",JSON.stringify(fd))
        res.json(fd)
})
app.get("/completedissues",(req,res)=>{
    var fd=fs.readFileSync(__dirname+"/data.txt")
    var data=JSON.parse(fd.toString())
    var filterdata=data.filter((issue)=>{
        return issue.status=="Completed"
    })
    res.json(filterdata)
})
app.get("/processingissues",(req,res)=>{
    var fd=fs.readFileSync(__dirname+"/data.txt")
    var data=JSON.parse(fd.toString())
    var filterdata=data.filter((issue)=>{
        return issue.status=="Processing..."
    })
    res.json(filterdata)
})
app.get("/pendingissues",(req,res)=>{
    var fd=fs.readFileSync(__dirname+"/data.txt")
    var data=JSON.parse(fd.toString())
    var filterdata=data.filter((issue)=>{
        return issue.status=="Pending..."
    })
    res.json(filterdata)
})
app.get("/deletetodo",(req,res)=>{
    todos.splice(req.query.id,1)
    res.json(todos)
})
app.get("/cookie",(req,res)=>{ 
    var fd=fs.readFileSync(__dirname+"/users.txt")
    var data=JSON.parse(fd.toString())
    var u= data.find((user)=>{
        return user.username==req.query.un && user.password==req.query.ps
    })
    if(u){
        res.cookie("username",req.query.un)
        res.cookie("password",req.query.ps)
        res.json("Correct User")
    }
    else{
        res.send("❌Invalid Credentials Re-enter correctly or signup using <a href='signupform.html'>Sign up</a")
    }
})
app.get("/session",(req,res)=>{
    if(req.query.un && req.query.ps )
   {
    var fd=fs.readFileSync(__dirname+"/users.txt")
    var data=JSON.parse(fd.toString())
    var u=data.find((user)=>{
        return user.username==req.query.un && user.password==req.query.ps
    })
    if(u)
    {
    req.session.username=req.query.un
    req.session.password=req.query.ps
    res.sendFile(__dirname+"/public/individualtodos.html")
    }
    else{
        res.send("Invalid Credentials ❌ Re-enter correctly or signup using <a href='signupform.html'>Sign up</a> ")
    }
  }
    else{ 
        res.send('Please fill two fields or login first using <a href="session.html">Login</a>')
    }
})
app.get("/individualtodo",(req,res)=>{
    if(req.session.username){
        res.sendFile(__dirname+"/public/individualtodos.html")
    }      
    else{
       res.redirect("/session.html")
    }
})
app.get("/addtodo",(req,res)=>{
    if(req.session.username && req.session.password){
        var fd=fs.readFileSync(__dirname+"/todos.txt")
        var data=JSON.parse(fd.toString())
        var user={
            username:req.session.username,
            password:req.session.password,
            todo:req.query.todo
        }
        data.push(user)
        fs.writeFileSync(__dirname+"/todos.txt",JSON.stringify(data))
        res.send("todo added")
    }
    else{
        res.send('invalid user login first using <a href="session.html">Login</a>')
    }
})
app.get("/displaytodos",(req,res)=>{
    if(req.session.username && req.session.password)
    {
    var fd=fs.readFileSync(__dirname+"/todos.txt")
    var data=JSON.parse(fd.toString())
    var us=data.filter((user)=>{
        return user.username==req.session.username && user.password==req.session.password
    })
    res.json(us)
    }
else{
res.send('invalid user login first using <a href="session.html">Login</a>')
}
})
app.get("/signup",(req,res)=>{
    if(req.query.ps==req.query.cps){
        var fd=fs.readFileSync(__dirname+"/users.txt")
        var data=JSON.parse(fd.toString())
        var user=data.find((u)=>{
            return u.username==req.query.un
        })
        if(user){
            res.send("User already exist with the given username please kindly create a unique username")
        }
        else{
            var fd=fs.readFileSync(__dirname+"/users.txt")
            var data=JSON.parse(fd.toString())
            var user=data.find((u)=>{
            return u.password==req.query.ps
           })
          if(user)
            {
            res.send("User already exist with the given password please kindly create a unique password")
            }
          else
          {
          req.session.username=req.query.un 
          req.session.password=req.query.ps 
          var fd=fs.readFileSync(__dirname+"/users.txt") 
          var data=JSON.parse(fd.toString()) 
          var newUser={ username:req.query.un, password:req.query.ps } 
          data.push(newUser) 
          fs.writeFileSync(__dirname+"/users.txt",JSON.stringify(data)) 
          res.send("Now you are signup successfully and you are eligible to maintain your own todos, to add todos into your account click <a href='individualtodos.html'>Enter todos into my account</a>")
        
          }
          }
        }
    
    else{
        res.send("Password and confirm password doesn't match")
    }
})