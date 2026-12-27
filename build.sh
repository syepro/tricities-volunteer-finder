#!/bin/sh
# Builds find.html, coquitlam.html, age-14.html ... and sitemap.xml from index.html. See build.js.
cd "$(dirname "$0")" && node build.js
