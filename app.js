
// if (process.env.NODE_ENV !== "production") {
//     require('dotenv').config();
// }


// console.log(process.env.SECRET)
// console.log(process.env.API_KEY)

// const express = require('express');
// const path = require('path');
// const mongoose = require('mongoose');
// const ejsMate = require('ejs-mate'); 
// const session = require('express-session');
// const { MongoStore } = require('connect-mongo');
// const flash = require('connect-flash');
// const ExpressError = require('./utils/ExpressError');
// const methodOverride = require('method-override');
// const passport = require('passport');
// const LocalStrategy = require('passport-local');
// const User = require('./models/user');
// // const helmet = require('helmet');

// const mongoSanitize = require('express-mongo-sanitize');


// const userRoutes = require('./routes/users');
// const campgroundRoutes = require('./routes/campgrounds');
// const reviewRoutes = require('./routes/reviews');
// // const dbURL = process.env.DB_URL;



// // mongoose.connect('mongodb://localhost:27017/yelp-camp');

// mongoose.connect('mongodb://localhost:27017/yelp-camp');
// // mongoose.connect(process.env.DB_URL);

// const secret = process.env.SECRET;

// if (!secret) {
//     throw new Error("SECRET environment variable is missing");
// }
// // const secret = process.env.SECRET || "thisshouldbeabettersecret!";

// const db = mongoose.connection;

// db.on("error", console.error.bind(console, "connection error:"));

// db.once("open", () => {
//     console.log("Database connected");
// });

// const app = express();

// app.engine('ejs', ejsMate)
// app.set('view engine', 'ejs');
// app.set('views', path.join(__dirname, 'views'));

// app.use(express.urlencoded({ extended: true }));
// app.use(methodOverride('_method'));
// app.use(express.static(path.join(__dirname, 'public')));
// app.use(mongoSanitize({
//     replaceWith: '_'
// }));

// const store = MongoStore.create({
//     mongoUrl: 'mongodb://localhost:27017/yelp-camp',
//     touchAfter: 24 * 60 * 60,
//     crypto: {
//         secret: 'thisshouldbeabettersecret!'
//     }
// });




// store.on("error", function (e) {
//     console.log("SESSION STORE ERROR", e);
// });


// app.set('trust proxy', 1);




// const sessionConfig = {
//     store: store,
//     name: 'session',
//     secret: 'thisshouldbeabettersecret!', 
//     resave: false,
//     saveUninitialized: true,
//     cookie: {
//         httpOnly: true, 
//         // secure: true,
//         expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
//         maxAge: 1000 * 60 * 60 * 24 * 7
//     }
// }
// app.use(session(sessionConfig))
// app.use(flash());
// // app.use(helmet());


// app.use(passport.initialize());
// app.use(passport.session());
// passport.use(new LocalStrategy(User.authenticate()));

// passport.serializeUser(User.serializeUser());
// passport.deserializeUser(User.deserializeUser());


// app.use((req, res, next) => {
//     console.log(req.query);
//     res.locals.currentUser = req.user;
//     res.locals.success = req.flash('success');
//     res.locals.error = req.flash('error'); 
//     next(); 
// })


// app.get('/', (req, res) => {
//     res.render('home');
// });

// // app.use((req, res, next) => {
// //     console.log(req.session)
// //     res.locals.currentUser = req.user;
// //     res.locals.success = req.flash('success');
// //     res.locals.error = req.flash('error'); 
// //     next(); 
// // })


// app.use('/', userRoutes);
// app.use('/campgrounds', campgroundRoutes) 
// app.use('/campgrounds/:id/reviews', reviewRoutes)


// app.all('/{*path}', (req, res, next) => {
//     next(new ExpressError('Page Not Found', 404))
// })

// app.use((err, req, res , nextf) => {
//     const {statusCode = 500 } = err;
//     if(!err.message) err.message = 'Oh No , something went wrong!f'
//     res.status(statusCode).render('error', { err }); 
// })

// app.listen(3000, () => {
//     console.log('Serving on port 3000');
// });



if (process.env.NODE_ENV !== "production") {
    require('dotenv').config();
}

const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const ejsMate = require('ejs-mate');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const flash = require('connect-flash');
const ExpressError = require('./utils/ExpressError');
const methodOverride = require('method-override');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/user');
const mongoSanitize = require('express-mongo-sanitize');

const userRoutes = require('./routes/users');
const campgroundRoutes = require('./routes/campgrounds');
const reviewRoutes = require('./routes/reviews');

// Environment variables
const DB_URL = process.env.DB_URL;
const secret = process.env.SECRET;

if (!DB_URL) {
    throw new Error('DB_URL environment variable is missing');
}

if (!secret) {
    throw new Error('SECRET environment variable is missing');
}

// Initialize Express
const app = express();

// Trust Vercel proxy for secure cookies
app.set('trust proxy', 1);

// Connect to MongoDB Atlas
// mongoose.connect(DB_URL)
//     .then(() => {
//         console.log('Database connected successfully');
//     })
//     .catch(err => {
//         console.error('MongoDB connection error:', err);
//     });

// EJS configuration
app.engine('ejs', ejsMate);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

app.use(express.static(path.join(__dirname, 'public')));

app.use(mongoSanitize({
    replaceWith: '_'
}));

// MongoDB session store
const store = MongoStore.create({
    mongoUrl: DB_URL,
    touchAfter: 24 * 60 * 60,
    crypto: {
        secret: secret
    }
});

store.on('error', function (e) {
    console.log('SESSION STORE ERROR:', e);
});

// Session configuration
const sessionConfig = {
    store: store,
    name: 'session',
    secret: secret,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
};

app.use(session(sessionConfig));
app.use(flash());

// Passport configuration
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Global variables for templates
// app.use((req, res, next) => {
//     res.locals.currentUser = req.user;
//     res.locals.success = req.flash('success');
//     res.locals.error = req.flash('error');
//     next();
// });

app.use((req, res, next) => {
    res.locals.currentUser = req.user || null;
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    next();
});

// Home route
app.get('/', (req, res) => {
    res.render('home');
});

// Application routes
app.use('/', userRoutes);
app.use('/campgrounds', campgroundRoutes);
app.use('/campgrounds/:id/reviews', reviewRoutes);

// 404 handler
// app.all('/{*path}', (req, res, next) => {
//     next(new ExpressError('Page Not Found', 404));
// });

app.all('*', (req, res, next) => {
    next(new ExpressError('Page Not Found', 404));
});

// Error handler
app.use((err, req, res, next) => {
    const { statusCode = 500 } = err;

    if (!err.message) {
        err.message = 'Oh no, something went wrong!';
    }

    res.status(statusCode).render('error', { err });
});


// const port = process.env.PORT || 3000;

// app.listen(port, () => {
//     console.log(`Serving on port ${port}`);
// });



const port = process.env.PORT || 3000;

async function startServer() {
    try {
        await mongoose.connect(DB_URL);

        console.log('Database connected successfully');

        app.listen(port, () => {
            console.log(`Serving on port ${port}`);
        });
    } catch (err) {
        console.error('Application startup failed:', err);
        process.exit(1);
    }
}

startServer();
























