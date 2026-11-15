#!/bin/sh
# Copies index.html to find.html, future.html, ... so clean addresses (tricitiesvolunteer.ca/find) work on GitHub Pages.
# Run after every change to index.html.
cd "$(dirname "$0")"
for page in find future beyond guide; do
  sed -e "s#<meta property=\"og:url\" content=\"https://tricitiesvolunteer.ca/\">#<meta property=\"og:url\" content=\"https://tricitiesvolunteer.ca/$page\">#" \
      -e "s#<link rel=\"canonical\" href=\"https://tricitiesvolunteer.ca/\">#<link rel=\"canonical\" href=\"https://tricitiesvolunteer.ca/$page\">#" index.html > "$page.html"
done
# The 404 page must not be indexed or claim the home page as its canonical
sed -e '/<link rel="canonical"/d' -e 's#<meta name="theme-color"#<meta name="robots" content="noindex">\n<meta name="theme-color"#' index.html > 404.html
