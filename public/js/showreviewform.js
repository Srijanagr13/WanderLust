const addReviewBtn = document.getElementById("addReviewBtn");
const reviewForm = document.getElementById("reviewFormContainer");

if (addReviewBtn && reviewForm) {
  addReviewBtn.addEventListener("click", () => {
    addReviewBtn.hidden = true;
    reviewForm.hidden = false;
  });
}