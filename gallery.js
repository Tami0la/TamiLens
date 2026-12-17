const feature = document.querySelector('#feature');
const viewer = document.querySelector('dialog');
function photo([file, description]) {
  const image = new Image();
  if (dimensions[file]) image.style.aspectRatio = dimensions[file].join(" / ");
  image.alt = description;
  image.src = 'web-images/' + file;
  return image;
}
function shuffled(items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function homepagePhotos() {
  const pools = shuffled(albums.filter(album => album.photos.length))
    .map(album => shuffled(album.photos));
  const selected = new Set();
  pools.sort((a,b) => a.length - b.length);
  return shuffled([0, 1].flatMap(() => pools.map(pool => {
    const item = pool.find(([file]) => !selected.has(file));
    if (item) selected.add(item[0]);
    return item;
  }).filter(Boolean)));
}

const credit = document.createElement('span');
credit.className = 'credit';
viewer.append(credit);
  let current, position;
  function show(index) {
    position = (index + current.length) % current.length;
    credit.textContent = current[position][2] || "";
    viewer.querySelector('img').replaceWith(photo(current[position]));
  }
  for (const {title, photos} of (feature ? [{ photos: homepagePhotos() }] : albums)) {
    if (!photos.length) continue;
    const grid = feature || document.createElement("div");
    if (!feature) {
    const heading = document.createElement('h2');
    heading.textContent = title;
    heading.id = title.toLowerCase().replace(' & ', '-and-').replaceAll(' ', '-');
    const link = document.createElement('a');
    link.href = '#' + heading.id;
    link.textContent = title;
    document.querySelector('#jump').append(link);
    grid.className = 'grid';
    document.querySelector('#albums').append(heading, grid);
    if (title === 'Assisted Work') {
      const note = document.createElement('p');
      note.textContent = 'Shoots I contributed to as a second shooter, lighting assistant or editor.';
      grid.before(note);
    }
    }
    photos.forEach((item,index) => {
      const button = document.createElement('button');
      const image = photo(item);
      image.loading = title === 'Sports' ? 'eager' : 'lazy';
      button.append(image);
      button.onclick = () => {
        current = photos;
        show(index);
        viewer.showModal();
      };
      grid.append(button);
    });
    if (!feature) arrangeGallery(grid, photos);
  }
  const [close, previous, next] = viewer.querySelectorAll('button');
  close.onclick = () => viewer.close();
  previous.onclick = () => show(position-1);
  next.onclick = () => show(position+1);
  viewer.onkeydown = event => {
    if (event.key === 'ArrowLeft') previous.click();
    if (event.key === 'ArrowRight') next.click();
  };

// Choose full rows with similar heights, including the last row.
function galleryRows(ratios, small) {
  const n = ratios.length;
  const cost = Array(n + 1).fill(Infinity);
  const end = [];
  cost[n] = 0;
  for (let i = n - 1; i >= 0; --i) {
    let sum = 0;
    for (let j = i; j < Math.min(n, i + (small ? 3 : 4)); ++j) {
      sum += ratios[j];
      const target = small ? 1.55 : 2.55;
      const score = cost[j + 1] + Math.log(sum / target) ** 2
        + (i === j && !small ? 0.6 : 0);
      if (score < cost[i]) {
        cost[i] = score;
        end[i] = j + 1;
      }
    }
  }
  const rows = [];
  for (let i = 0; i < n; i = end[i]) rows.push([i, end[i]]);
  return rows;
}

function arrangeGallery(grid, photos) {
  const buttons = Array.from(grid.children);
  const ratios = photos.map(([file]) => {
    const [width, height] = dimensions[file];
    return width / height;
  });
  const mobile = matchMedia('(max-width: 700px)');
  function layout() {
    const rows = galleryRows(ratios, mobile.matches).map(([start, end]) => {
      const row = document.createElement('div');
      row.className = 'photo-row';
      for (let i = start; i < end; i++) {
        buttons[i].style.flexGrow = ratios[i] * 10;
        row.append(buttons[i]);
      }
      return row;
    });
    grid.replaceChildren(...rows);
  }
  layout();
  mobile.addEventListener('change', layout);
}
