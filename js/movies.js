let moviesElement = document.getElementById('movies');
let genresElement = document.getElementById('genres');
let filterByTitleElement = document.getElementById('filter-1');
let filterByRateElement = document.getElementById('filter-2');
let rateSearchValueElement = document.getElementById('rateSearchValue');
let cartElement = document.getElementById('cart');
let cartCountElement = document.getElementById('cartCount');
const myModal = document.getElementById('myModal');
let modal = bootstrap.Modal.getOrCreateInstance(myModal);
let cartContentElement = document.getElementById('cartContent');
let pagginationElement = document.getElementById('paggination');
let pageNumberElement = document.getElementById('pageNumber');

let moviesArray = [];
let filteredMovies = [];
let genreId = 0;
let genresArray = [];
let cartArray = JSON.parse(localStorage.getItem('cartItems')) || [];
let moviesObject = {};
let genresObject = {};
let pageNumber = 1;
let htmlData = '';

let urlMovies = 'https://api.themoviedb.org/3/movie/popular?language=en-US&page=';
let urlGenres = 'https://api.themoviedb.org/3/genre/movie/list?language=en';
const optionsData = {
    method: 'GET',
    headers: {
        accept: 'application/json',
        Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJiZDQ1ZGQ3M2NlMDgxODcyMWUxNzk0NWFhNDU4Nzc3MyIsIm5iZiI6MTc1OTEzMjE5Mi4zODcsInN1YiI6IjY4ZGEzYTIwZmI5Mjc0OTMxMmUxY2FiNSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.J7RZK42gdIl5Y2rjw2icPS4IVuR7CiW-kDi2QTbB1DI'
    }
};

function setCategory(category) {
    if (category == "popular") {
        urlMovies = 'https://api.themoviedb.org/3/movie/popular?language=en-US&page=';
    } else if (category == "now playing") {
        urlMovies = 'https://api.themoviedb.org/3/movie/now_playing?language=en-US&page=';
    } else if (category == "upcoming") {
        urlMovies = 'https://api.themoviedb.org/3/movie/upcoming?language=en-US&page=';
    } else if (category == "top rated") {
        urlMovies = 'https://api.themoviedb.org/3/movie/top_rated?language=en-US&page=';
    }

    clearAndReset();
}

// Get API Data --> Movies & Genres

async function getMoviesData(url, options) {
    try {
        let response = await fetch(url + pageNumber, options);
        moviesObject = await response.json();
        moviesArray = await moviesObject.results;
        filteredMovies = moviesArray;
        viewMovies(moviesArray, moviesElement);
    } catch (error) {
        console.log(error);
    }
}

async function getGenresData(url, options) {
    try {
        let response = await fetch(url, options);
        genresObject = await response.json();
        genresArray = await genresObject.genres;
        viewGenres(genresArray, genresElement);
    } catch (error) {
        console.log(error);
    }
}

// CRUDS
// (R) View Movies, Cart, Genres and Details
function viewMovies(movies, element) {
    htmlData = '';
    movies.forEach(item => {
        htmlData += `
        <div class="col-sm-12 col-md-6 col-lg-4 p-4">
            <div class="card position-relative border-0" style="height: 550px;">
                <img src="https://image.tmdb.org/t/p/w500${item.backdrop_path}" class="card-img-top" style="height: 300px;" alt="${item.title}">
                <p class="position-absolute top-0 start-100 translate-middle border-0 rounded-pill bg-danger text-white px-3 py-1">${item.vote_average.toFixed(1)}/10</p>
                <div class="card-body bg-black text-white">
                    <h5 class="card-title">${item.title}</h5>
                    <p class="card-text overflow-hidden" style="height:120px;">${item.overview.slice(0, 200)}</p>
                    <a class="btn btn-outline-info mb-2" onclick="viewDetails(${item.id}, moviesElement)">View Details</a>
                    <a class="btn btn-danger mb-2" onclick="addToCart(${item.id})">Add to Cart</a>
                </div>
            </div>
        </div>
        `;
    });

    element.innerHTML = htmlData;
}

function viewCart(movies, element) {
    htmlData = '';
    console.log(movies);

    movies.forEach(item => {
        htmlData += `
        <div class="col-sm-12 col-md-6 col-lg-4 p-4">
            <div class="card position-relative border-0" style="height: 550px;">
                <img src="https://image.tmdb.org/t/p/w500${item.backdrop_path}" class="card-img-top" style="height: 300px;" alt="${item.title}">
                <p class="position-absolute top-0 start-100 translate-middle border-0 rounded-pill bg-danger text-white px-3 py-1">${item.vote_average.toFixed(1)}/10</p>
                <div class="card-body bg-black text-white">
                    <h5 class="card-title">${item.title}</h5>
                    <p class="card-text overflow-hidden" style="height:120px;">${item.overview.slice(0, 200)}</p>
                    <a class="btn btn-danger mb-2" onclick="removeFromCart(${item.id})">Remove from Cart</a>
                </div>
            </div>
        </div>
        `;
    });

    element.innerHTML = htmlData;
}

function viewGenres(genres, element) {
    htmlData = `
                    <h5 class="mt-3 mb-3 text-danger fw-bold"> Select Genres </h5>
                    <div class="form-check ms-4 py-2">
                        <input class="form-check-input" type="radio" name="radio-genres" value="0" id="radioGenresAll" checked
                        onclick="filterMovies(0, 'genre')">
                        <label for="radioGenresAll" class="form-label fw-bold fs-6">All</label>
                    </div>
                `;

    genres.forEach((item) => {
        htmlData += `
                    <div class="form-check ms-4 py-2">
                        <input class="form-check-input" type="radio" name="radio-genres" value="0" id="radioGenres${item.id}" 
                            onclick="filterMovies(${item.id}, 'genre')">
                        <label for="radioGenres${item.id}" class="form-label fw-bold fs-6">${item.name}</label>   
                    </div>
        `
    });

    element.innerHTML = htmlData;
}

function viewDetails(movieId, element) {
    // clearAndReset();
    // hidePaggination();
    let movie = moviesArray.find((item) => item.id == movieId);

    // Map genre ids to genre names using genreArray
    let genres = movie.genre_ids.map((gid, index) => {
        let genreObj = genresArray.find(g => g.id === gid);
        let name = genreObj ? genreObj.name : gid;
        let colors = ["primary", "secondary", "success", "danger", "warning", "info", "dark"];
        let color = colors[index % colors.length];
        return `<span class="badge bg-${color} me-1">${name}</span>`;
    }).join(" ");

    htmlData = `
        <div class="row g-4">
            <!-- Poster -->
            <div class="col-sm-12 col-md-5">
                <div class="position-relative">
                    <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" 
                         class="img-fluid rounded shadow" 
                         alt="${movie.title}">
                    <span class="position-absolute top-0 start-0 translate-middle rounded-pill bg-danger text-white px-3 py-1 fs-6">
                        ⭐ ${movie.vote_average.toFixed(1)} / 10
                    </span>
                </div>
            </div>

            <!-- Details -->
            <div class="col-sm-12 col-md-7">
                <div class="card border-0 shadow-sm bg-dark text-white h-100">
                    <div class="card-body d-flex flex-column">
                        <h2 class="card-title fw-bold mb-3">${movie.title}</h2>
                        <p class="text-secondary mb-1"><strong>Original Title:</strong> ${movie.original_title}</p>
                        <p class="text-secondary mb-1"><strong>Language:</strong> ${movie.original_language.toUpperCase()}</p>
                        <p class="text-secondary mb-1"><strong>Release Date:</strong> ${movie.release_date}</p>
                        
                        <div class="mb-3">
                            <strong>Genres:</strong><br>
                            ${genres}
                        </div>

                        <!-- Numeric stats visualized -->
                        <ul class="list-group list-group-flush mb-3">
                            <li class="list-group-item bg-dark text-white d-flex justify-content-between align-items-center">
                                Popularity
                                <span class="badge bg-info rounded-pill">${Math.round(movie.popularity)}</span>
                            </li>
                            <li class="list-group-item bg-dark text-white d-flex justify-content-between align-items-center">
                                Average Rating
                                <div class="flex-grow-1 mx-3">
                                    <div class="progress" style="height: 12px;">
                                        <div class="progress-bar bg-success" role="progressbar" 
                                            style="width: ${(movie.vote_average * 10).toFixed(0)}%;" 
                                            aria-valuenow="${movie.vote_average}" aria-valuemin="0" aria-valuemax="10">
                                        </div>
                                    </div>
                                </div>
                                <span class="badge bg-success">${movie.vote_average.toFixed(1)}</span>
                            </li>
                            <li class="list-group-item bg-dark text-white d-flex justify-content-between align-items-center">
                                Vote Count
                                <span class="badge bg-primary rounded-pill">${movie.vote_count.toLocaleString()}</span>
                            </li>
                        </ul>

                        <hr class="border-light">
                        <p class="card-text flex-grow-1">${movie.overview}</p>

                        <div class="mt-3">
                            <button class="btn btn-info" onclick="viewMovies(filteredMovies, moviesElement)">
                                ← Go Back
                            </button>
                            <button class="btn btn-danger" onclick="addToCart(${movie.id})">
                                Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    element.innerHTML = htmlData;

}
// (S) Filter Movies by Title or Rate first then filter them by Genre if selected
function filterMovies(val, type) {
    if (type == 'title') {
        // Filter by title and genre ;; val here is search keywords
        let filteredMoviesByTitle = moviesArray.filter((item) => item.title.toLowerCase().includes(val.toLowerCase()));
        filteredMovies = filteredMoviesByTitle;
        // There is a genre previously selected
        if (genreId != 0) {
            filteredMovies = filteredMoviesByTitle.filter((item) => item.genre_ids.includes(genreId));
        }
    } else if (type == 'rate') {
        // Fiter by rate and genre ;; val here is rate value
        let filteredMoviesByRate = moviesArray.filter((item) => parseFloat(item.vote_average).toFixed(1) >= parseFloat(filterByRateElement.value).toFixed(1));
        filteredMovies = filteredMoviesByRate;
        if (genreId != 0) {
            filteredMovies = filteredMoviesByRate.filter((item) => item.genre_ids.includes(genreId));
        }
        rateSearchValueElement.innerText = val;
    } else if (type == 'genre') {
        // Fiter by genre and title if title is active or genre and rate only if rate is active ;; val here is genreId
        genreId = val;

        // Title
        if (filterByTitleElement.value) {
            console.log('Title');
            let filteredMoviesByTitle = moviesArray.filter((item) => item.title.toLowerCase().includes(filterByTitleElement.value.toLowerCase()));
            filteredMovies = filteredMoviesByTitle;
            if (val != 0) {
                filteredMovies = filteredMoviesByTitle.filter((item) => item.genre_ids.includes(genreId));
            }
        }
        // Rate
        else if (filterByRateElement.value != 0) {
            console.log('Rate');
            let filteredMoviesByRate = moviesArray.filter((item) => parseFloat(item.vote_average).toFixed(1) >= parseFloat(filterByRateElement.value).toFixed(1));
            filteredMovies = filteredMoviesByRate;
            if (val != '0') {
                filteredMovies = filteredMoviesByRate.filter((item) => item.genre_ids.includes(genreId));
            }
        } else {
            console.log('All');
            filteredMovies = moviesArray;
            if (val != 0)
                filteredMovies = moviesArray.filter((item) => item.genre_ids.includes(genreId));
        }
    }

    viewMovies(filteredMovies, moviesElement);
}
// (C) Add selected movie to cart
function addToCart(movieId) {
    let movie = moviesArray.find((item) => item.id == movieId);

    if (!cartArray.find((item) => item.id == movieId)) {
        cartArray.push(movie);
    }

    // Store cart in Local Storage
    localStorage.setItem('cartItems', JSON.stringify(cartArray));

    // Update the cart counter
    cartCountElement.innerText = JSON.parse(localStorage.getItem('cartItems')).length;
}
// (D) Remove selected movie from cart
function removeFromCart(movieId) {
    // Refill cartArray from localStorage
    cartArray = JSON.parse(localStorage.getItem('cartItems'));

    let index = cartArray.findIndex((item) => item.id == movieId);
    cartArray.splice(index, 1);

    // If cart content is empty, then hide it
    if (cartArray.length < 1) {
        modal.hide();
    }

    // Store updated cart after removing the element in Local Storage
    localStorage.setItem('cartItems', JSON.stringify(cartArray));

    // Update the cart counter
    cartCountElement.innerText = JSON.parse(localStorage.getItem('cartItems')).length;

    viewCart(cartArray, cartContentElement);
}


// Utils Functions

// Paggination - nextPage
function nextPage() {
    pageNumber >= moviesObject.total_pages ? pageNumber = moviesObject.total_pages : pageNumber += 1;
    getMoviesData(urlMovies, optionsData);
    pageNumberElement.innerText = pageNumber;
    getGenresData(urlGenres, optionsData);
}

// Paggination - prevPage
function prevPage() {
    pageNumber <= 1 ? pageNumber = 1 : pageNumber -= 1;
    getMoviesData(urlMovies, optionsData);
    pageNumberElement.innerText = pageNumber;
    getGenresData(urlGenres, optionsData);

}

// Hide paggination in details view
function hidePaggination() {
    pagginationElement.style.display = 'none';
}

// Change navigation item class to selected when users clicks it
function changeNavigation(event) {
    event.currentTarget.querySelectorAll(".selected")
        .forEach(li => li.classList.remove("selected"));

    event.target.classList.add("selected");
}

// Change active search field based on the selected readio button type (title or rate)
function changeActive(val) {
    // Disable all fields
    document.querySelectorAll('.radio-filter').forEach((elem) => {
        elem.disabled = true;
        // elem.type == 'text' ? elem.value = '' : elem.value = 0;
    });
    // Enable selected one
    document.getElementById(`filter-${val}`).disabled = false;

    clearAndReset();
}

// Clear search form
function clearAndReset() {
    filterByTitleElement.value = '';
    filterByRateElement.value = 0;
    rateSearchValueElement.innerHTML = 0;
    genreId = 0;
    filteredMovies = [];
    getMoviesData(urlMovies, optionsData);
    getGenresData(urlGenres, optionsData);
}

getMoviesData(urlMovies, optionsData);
getGenresData(urlGenres, optionsData);
// Show # of items inside cart at page first loads
cartCountElement.innerText = JSON.parse(localStorage.getItem('cartItems')).length;