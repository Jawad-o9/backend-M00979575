require("dotenv").config({ path: "./config.env" });
const port = process.env.PORT || 3000;

const { MongoClient, ObjectId } = require("mongodb");
const uri = process.env.MONGODB_PREFIX + process.env.MONGODB_USERNAME + ":" +
    process.env.MONGODB_PASSWORD + process.env.MONGODB_URL;
const client = new MongoClient(uri);
const db = client.db("AS_Club");      //database name

const express = require("express");
const cors = require("cors");
const app = express();
var path = require("path");
app.use(cors());
app.use(express.json());

app.use(function (request, response, next) { //logger middleware
    console.log("incoming " + request.method +
        " request to:" + request.url);
    next();
});

/** 
var productsArray = [
    {
        id: 1001,
        title: "Coding & Web Design",
        description: "Learn how to code and design websites",
        location: "Hendon",
        price: 150,
        availableInventory: 5,
        image: "coding.jpeg",
        icon: "fas fa-laptop-code"
    },
    {
        id: 1002,
        title: "Martial Arts",
        description: "Master self-discipline and defend with confidence",
        location: "Colindale",
        price: 80,
        availableInventory: 5,
        image: "martial_arts.jpeg",
        icon: "fas fa-user-ninja"
    },
    {
        id: 1003,
        title: "Performing Arts",
        description: "Unleash your inner star and shine on stage",
        location: "Harrow",
        price: 120,
        availableInventory: 5,
        image: "performing_arts.jpeg",
        icon: "fas fa-theater-masks"
    },
    {
        id: 1004,
        title: "Yoga & Meditation",
        description: "Find your inner calm and stretch your limits",
        location: "Camden",
        price: 90,
        availableInventory: 5,
        image: "yoga.jpeg",
        icon: "fas fa-spa"
    },
    {
        id: 1005,
        title: "Art & Crafts",
        description: "Unlock your creativity and make amazing creations",
        location: "Greenwich",
        price: 70,
        availableInventory: 5,
        image: "arts_crafts.jpeg",
        icon: "fas fa-palette"
    },
    {
        id: 1006,
        title: "Football",
        description: "Dribble, pass, and shoot like a pro",
        location: "Wembley",
        price: 110,
        availableInventory: 5,
        image: "football.jpeg",
        icon: "fas fa-football-ball"
    },
    {
        id: 1007,
        title: "Dance",
        description: "Express yourself and groove to the rhythm",
        location: "Camden",
        price: 95,
        availableInventory: 5,
        image: "dance.jpeg",
        icon: "fas fa-music"
    },
    {
        id: 1008,
        title: "Chess",
        description: "Develop critical thinking and strategic planning skills",
        location: "Hammersmith",
        price: 95,
        availableInventory: 5,
        image: "chess.jpeg",
        icon: "fas fa-chess"
    },
    {
        id: 1009,
        title: "Maths club",
        description: "Sharpen your mind and boost your problem-solving skills",
        location: "Edgware",
        price: 95,
        availableInventory: 5,
        image: "maths.jpeg",
        icon: "fas fa-calculator"
    },
    {
        id: 1010,
        title: "Science club",
        description: "Learn about the world around us",
        location: "Stratford",
        price: 95,
        availableInventory: 5,
        image: "science.jpeg",
        icon: "fas fa-flask"
    },
    {
        id: 1011,
        title: "Gymnastics",
        description: "Develop strength, flexibility, and coordination",
        location: "islington",
        price: 95,
        availableInventory: 5,
        image: "gymnastics.jpeg",
        icon: "fas fa-dumbbell"
    },
    {
        id: 1012,
        title: "The History club",
        description: "Learn about the past",
        location: "Isle of wight",
        price: 95,
        availableInventory: 5,
        image: "history.jpeg",
        icon: "fas fa-book"
    },
    {
        id: 1013,
        title: "Cricket club",
        description: "Learn how to play cricket",
        location: "Dagenham",
        price: 95,
        availableInventory: 5,
        image: "cricket.jpeg",
        icon: "fas fa-bat-cricket"
    }
]
*/


var publicPath = path.resolve(__dirname, "staticFiles");
app.use("/images", express.static(publicPath));


app.get("/lessons", async function (request, response) {
    let collection = await db.collection("lessons");
    let results = await collection.find({}).toArray();
    response.send(results);
});

app.post("/orders", async function (request, response) {
    var body = request.body;
    let collection = await db.collection("orders");
    let result = await collection.insertOne(body);
    response.send(result);
});

app.put("/lessons/:_id", async function (request, response) {
    var body = request.body;
    let collection = await db.collection("lessons");

    const query = { _id: new ObjectId(request.params._id) };
    const updates = {
        $set: request.body
    };

    let result = await collection.updateOne(query, updates);
    response.send(result);
    console.log(result);
});

app.delete("/orders/:id", async function (req, res) {
    const query = { _id: new ObjectId(req.params.id) };
    const collection = db.collection("orders");
    let result = await collection.deleteOne(query);
    console.log(result);
    res.send(result).status(200);
});

app.get("/enrolment/:lessonid", async function (request, response) {
    let lessonid = Number(request.params.lessonid);
    let collection = await db.collection("orders");
    let orders = await collection.find({}).toArray();

    let count = 0;

    for (let i = 0; i < orders.length; i++) {
        let ids = orders[i].lessonID;
        if (ids) {
            for (let j = 0; j < ids.length; j++) {
                if (ids[j] === lessonid) {
                    count++;
                }
            }
        }
    }

    response.json(count);
});

app.get("/search/:term", async function (request, response) {
    let term = request.params.term.toLowerCase();
    let collection = await db.collection("lessons");
    let lessons = await collection.find({}).toArray();

    let results = [];

    for (let i = 0; i < lessons.length; i++) {
        let lesson = lessons[i];
        let title = String(lesson.title).toLowerCase();
        let location = String(lesson.location).toLowerCase();
        let price = String(lesson.price).toLowerCase();
        let spaces = String(lesson.availableInventory).toLowerCase();

        if (title.includes(term) || location.includes(term) || price.includes(term) || spaces.includes(term)) {
            results.push(lesson);
        }
    }

    response.json(results);
});

app.use(function (request, response) {
    response.status(404).send("Page not found!");
});

// Starting the server
app.listen(port, function () {
    console.log("App started on port" + port);
});