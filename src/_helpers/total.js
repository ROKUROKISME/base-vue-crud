const countTotal = (data) => {
  return data.reduce((total, item) => {
    return total + item.harga * item.qty;
  }, 0);
};

export { countTotal };
