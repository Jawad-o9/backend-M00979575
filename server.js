// load db details from config.env
require("dotenv").config({ path: "./config.env" });

const express = require("express");
const cors = require("cors");
const path = require("path");
const { MongoClient, ObjectId } = require("mongodb");

const port = process.env.PORT || 3000;

// connect to mongodb
const uri = process.env.MONGODB_PREFIX + process.env.MONGODB_USERNAME + ":" +
    process.env.MONGODB_PASSWORD + process.env.MONGODB_URL;
const client = new MongoClient(uri);
const db = client.db("AS_Club");

const app = express();
app.use(cors());
app.use(express.json());

// logger
app.use(function (request, response, next) {
    console.log("Incoming " + request.method + " request to: " + request.url);
    next();
});

// lesson images
const imagesPath = path.resolve(__dirname, "staticFiles");
app.use("/images", express.static(imagesPath));

// get all lessons
app.get("/lessons", async function (request, response) {
    const collection = db.collection("lessons");
    const lessons = await collection.find({}).toArray();
    response.send(lessons);
});

// save new order
app.post("/orders", async function (request, response) {
    const collection = db.collection("orders");
    const result = await collection.insertOne(request.body);
    response.send(result);
});

// update a lesson
app.put("/lessons/:_id", async function (request, response) {
    const collection = db.collection("lessons");
    const query = { _id: new ObjectId(request.params._id) };
    const updates = { $set: request.body };
    const result = await collection.updateOne(query, updates);
    console.log(result);
    response.send(result);
});

// delete an order
app.delete("/orders/:id", async function (request, response) {
    const collection = db.collection("orders");
    const query = { _id: new ObjectId(request.params.id) };
    const result = await collection.deleteOne(query);
    console.log(result);
    response.send(result);
});

// spaces sold for one lesson
app.get("/enrolment/:lessonid", async function (request, response) {
    const lessonid = Number(request.params.lessonid);
    const collection = db.collection("orders");
    const orders = await collection.find({}).toArray();

    let count = 0;
    for (let i = 0; i < orders.length; i++) {
        const ids = orders[i].lessonID || [];
        for (let j = 0; j < ids.length; j++) {
            if (ids[j] === lessonid) {
                count++;
            }
        }
    }
    response.json(count);
});

// search lessons
app.get("/search/:term", async function (request, response) {
    const term = request.params.term.toLowerCase();
    const collection = db.collection("lessons");
    const lessons = await collection.find({}).toArray();

    const results = [];
    for (let i = 0; i < lessons.length; i++) {
        const lesson = lessons[i];
        const title = String(lesson.title).toLowerCase();
        const location = String(lesson.location).toLowerCase();
        const price = String(lesson.price);
        const spaces = String(lesson.availableInventory);
        if (title.includes(term) || location.includes(term) ||
            price.includes(term) || spaces.includes(term)) {
            results.push(lesson);
        }
    }
    response.json(results);
});

// anything else
app.use(function (request, response) {
    response.status(404).send("Page not found!");
});

app.listen(port, function () {
    console.log("App started on port " + port);
});
