var photos = [];
var currentIndex = 0;
var photoElement = null;
var slideshowInterval = null;
var nextImage = new Image();

function loadPhotosList() {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'api/photos.json', true);
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4 && xhr.status === 200) {
            photos = JSON.parse(xhr.responseText);
            if (photos.length > 0) {
                loadPhoto(currentIndex);
                preloadNext();
                startSlideshow();
            }
        }
    };
    xhr.send();
}

function loadPhoto(index) {
    if (photoElement) {
        photoElement.src = 'photos/' + photos[index];
    }
}

function preloadNext() {
    var nextIndex = (currentIndex + 1) % photos.length;
    nextImage.src = 'photos/' + photos[nextIndex];
}

function changePhoto() {
    photoElement.style.opacity = '0';

    setTimeout(function() {
        currentIndex = (currentIndex + 1) % photos.length;
        loadPhoto(currentIndex);
        preloadNext();
        photoElement.style.opacity = '1';
    }, 600);
}

function startSlideshow() {
    slideshowInterval = setInterval(changePhoto, 5000);
}

function stopSlideshow() {
    if (slideshowInterval) {
        clearInterval(slideshowInterval);
        slideshowInterval = null;
    }
}

function initSlideshow() {
    photoElement = document.getElementById('photo');
    if (photoElement) {
        loadPhotosList();
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSlideshow);
} else {
    initSlideshow();
}