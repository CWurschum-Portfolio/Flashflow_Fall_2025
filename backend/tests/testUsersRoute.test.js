// const express = require("express");
// const router = express.Router();
// const admin = require('../config/firebaseAdmin');
// const db = admin.firestore();

// /**
//  * Route to get all users from firebase
//  */
// router.get("/users", async (req, res) => {
//     console.log("Calling /get testUsersRoute.js");
//     try {
//         const users = await listAllUsers();

//         if (users.length === 0) {
//             console.log("No users found.");
//             res.status(404).json({msg : "No users found"});
//         }

//         res.status(200).json(users);
//     } catch (error) {
//         console.error("Something happened.", error);
//     }
// });

// /**
//  * Route to create a user
//  */
// router.post("/user", async (req, res) => {
//     // get email and password from request argument
//     const email = req.body.email;
//     const password = req.body.password;

//     if (!email || !password) {
//         return res.status(400).json({msg: "Email and password are required to create a new user."});
//     }

//     try {
//         const newUser = await admin.auth().createUser({
//             email: email,
//             password: password,
//         });

//         res.status(201).send(`New user successfully created. ${newUser.uid}`);

//     } catch (error) {
//         console.error("Unable to create new user.", error);
//         res.status(500).json({msg : error.message});
//     }
// });

// const listAllUsers = async (nextPageToken) => {
//     // get list of all users
//     const users = [];

//     const userResultList = await admin.auth().listUsers(50);

//     try {
//         userResultList.users.forEach((userRecord) => {
//             users.push({
//                 uid: userRecord.uid,
//                 email: userRecord.email,
//                 displayName: userRecord.displayName,
//                 photoURL: userRecord.photoURL
//             });
//         });
//         return users;
//     } catch (error) {
//         console.log("Could not get users.", error);
//         throw error;
//     }
// }

// module.exports = router;