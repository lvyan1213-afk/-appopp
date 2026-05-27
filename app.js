const plans = {
  basic: { name: "基础喂食", price: 49 },
  clean: { name: "清洁加护", price: 69 },
  comfort: { name: "陪伴安抚", price: 89 },
};

function markCurrentLinks() {
  const current = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("a[href]").forEach((link) => {
    if (link.getAttribute("href") === current) {
      link.setAttribute("aria-current", "page");
    }
  });
}

function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function selectedPlan() {
  const checked = document.querySelector("input[name='plan']:checked");
  return plans[checked?.value || "basic"];
}

function initBooking() {
  const form = document.querySelector("#bookingForm");
  if (!form) return;

  const visitDate = document.querySelector("#visitDate");
  const duration = document.querySelector("#duration");
  const summaryPlan = document.querySelector("#summaryPlan");
  const summaryDuration = document.querySelector("#summaryDuration");
  const summaryTotal = document.querySelector("#summaryTotal");
  const summaryCaution = document.querySelector("#summaryCaution");
  const dialog = document.querySelector("#confirmDialog");
  const dialogText = document.querySelector("#dialogText");
  const closeDialog = document.querySelector("#closeDialog");
  const lockInfo = document.querySelector("#lockInfo");
  const toggleLock = document.querySelector("#toggleLock");
  const petPhoto = document.querySelector("#petPhoto");
  const petPreview = document.querySelector("#petPreview");
  let lockTimer;

  function updateSummary() {
    const plan = selectedPlan();
    const durationValue = Number(duration.value);
    const durationFee = Math.max(0, durationValue - 30);
    const photoFee = document.querySelector("#photoReport").checked ? 0 : -5;
    const keyFee = document.querySelector("#keyPickup").checked ? 10 : 0;
    const total = plan.price + 12 + durationFee + photoFee + keyFee;

    summaryPlan.textContent = plan.name;
    summaryDuration.textContent = `${durationValue} 分钟`;
    summaryTotal.textContent = `¥${total}`;
    summaryCaution.textContent = `${document.querySelector("#personality").value} · ${document.querySelector("#riskLevel").value}`;
  }

  visitDate.value = toDateInputValue(new Date(Date.now() + 24 * 60 * 60 * 1000));
  form.addEventListener("input", updateSummary);
  form.addEventListener("change", updateSummary);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    dialogText.textContent = `${formData.get("petName") || "宠物"}的${selectedPlan().name}已安排在 ${formData.get("visitDate")} ${formData.get("visitTime")}，照护员接单后才可查看加密入户信息。`;
    dialog.showModal();
  });
  closeDialog.addEventListener("click", () => dialog.close());

  toggleLock.addEventListener("click", () => {
    clearTimeout(lockTimer);
    lockInfo.type = "text";
    toggleLock.textContent = "已临时显示";
    lockTimer = setTimeout(() => {
      lockInfo.type = "password";
      toggleLock.textContent = "显示 10 秒";
    }, 10000);
  });

  petPhoto.addEventListener("change", () => {
    const file = petPhoto.files?.[0];
    if (!file) return;
    petPreview.src = URL.createObjectURL(file);
  });

  updateSummary();
}

function initOrders() {
  const availability = document.querySelector("#availableNow");
  const dialog = document.querySelector("#acceptDialog");
  const dialogText = document.querySelector("#acceptDialogText");
  const closeDialog = document.querySelector("#closeAcceptDialog");

  if (availability) {
    availability.addEventListener("click", () => {
      const nextState = availability.getAttribute("aria-pressed") !== "true";
      availability.setAttribute("aria-pressed", String(nextState));
      availability.classList.toggle("is-on", nextState);
      availability.textContent = nextState ? "可接单" : "暂停接单";
    });
  }

  document.querySelectorAll(".accept-button").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".order-card");
      button.classList.add("is-accepted");
      button.textContent = "已接单";
      dialogText.textContent = `${card.dataset.order}的订单已加入今日行程，预计收入 ¥${card.dataset.price}。门锁信息将在服务开始前限时解密。`;
      dialog.showModal();
    });
  });

  if (closeDialog) {
    closeDialog.addEventListener("click", () => dialog.close());
  }
}

function initRegister() {
  const form = document.querySelector("#registerForm");
  if (!form) return;

  const message = document.querySelector("#registerMessage");
  const codeHint = document.querySelector("#codeHint");
  const phonePattern = /^1[3-9]\d{9}$/;
  const idPattern = /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/;

  document.querySelector("#sendCode").addEventListener("click", () => {
    codeHint.textContent = "演示验证码：123456";
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const phone = document.querySelector("#phone").value.trim();
    const idNumber = document.querySelector("#idNumber").value.trim();
    const smsCode = document.querySelector("#smsCode").value.trim();
    const agreed = document.querySelector("#privacyAgree").checked;
    const errors = [];

    if (!document.querySelector("#realName").value.trim()) errors.push("请输入真实姓名");
    if (!phonePattern.test(phone)) errors.push("请输入有效的 11 位手机号");
    if (!idPattern.test(idNumber)) errors.push("请输入有效的 18 位身份证号码");
    if (smsCode !== "123456") errors.push("验证码不正确");
    if (!agreed) errors.push("请先同意隐私和服务安全规则");

    message.className = `form-message ${errors.length ? "is-error" : "is-ok"}`;
    message.textContent = errors.length ? errors[0] : `注册验证通过：${phone.slice(0, 3)}****${phone.slice(7)}，身份证 ${idNumber.slice(0, 4)}**********${idNumber.slice(-4)}`;
  });
}

function initAuthPrompt() {
  const dialog = document.querySelector("#authDialog");
  if (!dialog || sessionStorage.getItem("fd-auth-seen")) return;

  dialog.showModal();
  document.querySelector("#skipAuth").addEventListener("click", () => {
    sessionStorage.setItem("fd-auth-seen", "1");
    dialog.close();
  });
  document.querySelector("#loginEntry").addEventListener("click", () => {
    sessionStorage.setItem("fd-auth-seen", "1");
    dialog.close();
    location.href = "mine.html";
  });
}

function initShare() {
  const form = document.querySelector("#shareForm");
  if (!form) return;

  const photo = document.querySelector("#sharePhoto");
  const preview = document.querySelector("#sharePreview");
  const feed = document.querySelector("#feedGrid");
  const text = document.querySelector("#shareText");

  photo.addEventListener("change", () => {
    const file = photo.files?.[0];
    if (!file) return;
    preview.src = URL.createObjectURL(file);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const card = document.createElement("article");
    card.className = "panel feed-card";
    card.innerHTML = `
      <img src="${preview.src}" alt="新发布的宠物照片" />
      <div><strong>我刚刚发布</strong><span>现在 · 我的分享</span></div>
      <p>${text.value.trim() || "分享一个可爱的饭点瞬间。"}</p>
    `;
    feed.prepend(card);
    text.value = "";
  });
}

markCurrentLinks();
initAuthPrompt();
initBooking();
initOrders();
initRegister();
initShare();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js");
}
