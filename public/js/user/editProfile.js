(() => {
  const initializeProfilePhotoEditor = () => {
    const form = document.getElementById("profile-edit-form");
    if (!form) return;

    const input = document.getElementById("profile-photo-input");
    const removeButton = document.getElementById("profile-photo-remove-button");
    const avatar = document.getElementById("profile-photo-preview");
    const hint = document.getElementById("profile-photo-hint");
    const removeInput = document.getElementById("profile-photo-remove");
    const changeLabel = document.getElementById("profile-photo-change-label");

    const defaultInitial = form.dataset.defaultInitial || "U";
    const hadPhotoInitially = form.dataset.hadPhoto === "true";

    if (!input || !removeButton || !avatar || !hint || !removeInput || !changeLabel) {
      console.error("Profile photo editor: required form elements were not found.");
      return;
    }

    let previewUrl = null;

    const clearPreviewUrl = () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        previewUrl = null;
      }
    };

    const showInitial = () => {
      avatar.replaceChildren(document.createTextNode(defaultInitial));
    };

    const showImage = (src) => {
      const image = document.createElement("img");
      image.src = src;
      image.alt = "Profile photo preview";
      avatar.replaceChildren(image);
    };

    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) return;

      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
      if (!allowedTypes.includes(file.type)) {
        input.value = "";
        clearPreviewUrl();
        hint.textContent = "Please choose a JPG, PNG or WEBP image.";
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        input.value = "";
        clearPreviewUrl();
        hint.textContent = "Image must be smaller than 5 MB.";
        return;
      }

      clearPreviewUrl();
      previewUrl = URL.createObjectURL(file);
      showImage(previewUrl);
      removeInput.value = "false";
      changeLabel.textContent = "Change photo";
      hint.textContent = "Preview updated. Click Save changes to upload this photo.";
    });

    removeButton.addEventListener("click", (event) => {
      event.preventDefault();
      input.value = "";
      clearPreviewUrl();

      // Removal is staged here. The server processes it only after Save changes.
      removeInput.value = hadPhotoInitially ? "true" : "false";
      showInitial();
      changeLabel.textContent = "Add photo";
      hint.textContent = hadPhotoInitially
        ? "Photo will be removed when you click Save changes."
        : "No saved profile photo to remove.";
    });

    window.addEventListener("pagehide", clearPreviewUrl);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeProfilePhotoEditor);
  } else {
    initializeProfilePhotoEditor();
  }
})();
