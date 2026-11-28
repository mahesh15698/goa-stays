# Goa Stays by Sanket

Static site (HTML, CSS, JS). No npm, no build tools.

## 1. Add your photos
Copy your two property folders into `images/`, keeping the folder names:

```
images/
  3BHK_Villa/       (Bedroom1, Bedroom2, Living_room, Pool, ...)
  2BHK_Apartment/   (Bedroom1, Dinning Area, Pool, ...)
```

AVIF, JPG, PNG and WebP all work, and file names do not matter. Each room folder becomes a filter button on the site.

## 2. Build the galleries
In the VS Code terminal, from this folder:

```
python build_gallery.py        (Windows: py build_gallery.py)
```

This rewrites `js/photos.js`. Run it again whenever you add or remove photos.

## 3. Run locally
Install the "Live Server" extension, right-click `index.html`, choose "Open with Live Server".

## 4. Edit details
Top of `js/main.js`: phone number, Web3Forms key, YouTube ID, amenities. Check the amenity lists match the real properties.

## 5. Deploy
1. Push to the `main` branch of a GitHub repo.
2. Settings > Pages > Source: GitHub Actions.
3. The workflow in `.github/workflows/deploy.yml` rebuilds the galleries and publishes the site.
