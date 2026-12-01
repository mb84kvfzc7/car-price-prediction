function predict(row) {
  const vector = new Float32Array(fitted.count);
  fitted.nums.forEach((name, i) => {
    const slot = fitted.numIndices[i];
    if (slot >= 0) vector[slot] = ((row[name] ?? fitted.median[i]) - fitted.mean[i]) / fitted.scale[i];
  });
  for (const [name, indices] of Object.entries(fitted.cats)) {
    const slot = indices[row[name]];
    if (Number.isInteger(slot) && slot >= 0) vector[slot] = 1;
  }
  let price = fitted.init;
  for (const tree of fitted.trees) {
    let node = tree[0];
    while (node[2] >= 0) node = tree[vector[node[0]] <= node[1] ? node[2] : node[3]];
    price += fitted.rate * node[4];
  }
  return price;
<<<<<<< HEAD
}
=======
}
>>>>>>> refs/remotes/origin/main
