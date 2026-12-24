function createTagInput(selector) {
  new TomSelect(selector, {
    create: true,
    persist: false,
    plugins: ["remove_button"],
  });
}

createTagInput("#developers");
createTagInput("#genres");
