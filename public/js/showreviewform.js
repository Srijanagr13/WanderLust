const addReviewBtn = document.getElementById("addReviewBtn");
const reviewForm = document.getElementById("reviewFormContainer");

if (addReviewBtn && reviewForm) {
  addReviewBtn.addEventListener("click", () => {
    addReviewBtn.hidden = true;
    reviewForm.hidden = false;
  });
}
let cancelReviewBtn = document.getElementById("cancelReviewBtn");
let reviewFormContainer = document.getElementById("reviewFormContainer");

cancelReviewBtn.addEventListener("click", () => {
  reviewFormContainer.hidden = true;
  addReviewBtn.hidden = false;

  document.querySelector("#reviewFormContainer form").reset();
});
