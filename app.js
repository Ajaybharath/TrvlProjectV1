// ----------------- GLOBAL STATE -----------------
let currentStep = 1;
let totalSteps = 5;

// Stores uploaded files globally
const selectedFiles = [];

// Signature storage (for upload + paths)
const signatureFiles = {};
const signatureData = {};


// ----------------- UTILITIES -----------------
function asNumber(value) {
    const n = parseFloat(value);
    return isNaN(n) ? 0 : n;
}


// ========== ACTUAL EXPENSES ==========

// ========== ACTUAL EXPENSES (VALIDATED + LIVE) ==========

function validateAeInputs() {
    let valid = true;

    const $desc = $("#aeDesc");
    const $amount = $("#aeAmount");

    const desc = ($desc.val() || "").trim();
    const amt = parseFloat($amount.val());

    // Validate Description
    if (!desc) {
        markInvalid($desc);
        valid = false;
    } else {
        markValid($desc);
    }

    // Validate Amount
    if (!amt || amt <= 0) {
        markInvalid($amount);
        valid = false;
    } else {
        markValid($amount);
    }

    return valid;
}

// 🔹 Live Validation while typing
$("#aeDesc, #aeAmount").on("input change blur", function () {
    validateAeInputs();
});


function recalcActualExpenseTotal() {
    let total = 0;

    $("#aeTableBody tr.ae-row").each(function () {
        const amt = parseFloat($(this).find("td:eq(2)").text()) || 0;
        total += amt;
    });

    $("#totalActualExpenses").text(`₹ ${total.toFixed(2)}`);

    recalcBillSection(); // Important!
}

let aeEditIndex = -1;


// ➕ Add Actual Expense Row
$("#addAeBtn").on("click", function () {

    if (!validateAeInputs()) {
        scrollToFirstError();
        return;
    }

    const desc = $("#aeDesc").val().trim();
    const amt = parseFloat($("#aeAmount").val());

    $("#aeTableBody .no-data").remove();

    $("#aeTableBody").append(`
        <tr class="ae-row">
            <td></td>
            <td>${desc}</td>
            <td>${amt.toFixed(2)}</td>
            <td>
                <button type="button" class="action-btn ae-edit">Edit</button>
                <button type="button" class="action-btn ae-del">Delete</button>
            </td>
        </tr>
    `);

    refreshAeNumbers();
    clearAeForm();
    $("#aeDesc, #aeAmount").removeClass("is-valid is-invalid"); // Remove highlight
    recalcActualExpenseTotal();
});

// Refresh serial #
function refreshAeNumbers() {
    $("#aeTableBody tr.ae-row").each((i, row) =>
        $(row).find("td:first").text(i + 1)
    );
}

function clearAeForm() {
    $("#aeDesc").val("");
    $("#aeAmount").val("");
}


// ✏ Edit Row
$(document).on("click", ".ae-edit", function () {
    const $row = $(this).closest("tr");
    aeEditIndex = $row.index();

    $("#aeDesc").val($row.find("td:eq(1)").text());
    $("#aeAmount").val($row.find("td:eq(2)").text());

    $row.remove();
    refreshAeNumbers();
    recalcActualExpenseTotal();
});

// 🗑 Delete Row
$(document).on("click", ".ae-del", function () {
    $(this).closest("tr").remove();
    refreshAeNumbers();

    if ($("#aeTableBody tr.ae-row").length === 0) {
        $("#aeTableBody").html(`
            <tr class="no-data">
                <td colspan="4" style="text-align:center;color:#888;padding:12px;">
                    No Actual Expenses added yet.
                </td>
            </tr>
        `);
    }

    recalcActualExpenseTotal();
});


// EDIT Higher Class Journey
$(document).on("click", ".hc-edit", function () {
    const $row = $(this).closest("tr");
    hcEditIndex = $row.index();

    $("#hcDate").val($row.find("td:eq(1)").text());
    $("#hcFrom").val($row.find("td:eq(2)").text());
    $("#hcTo").val($row.find("td:eq(3)").text());
    $("#hcMode").val($row.find("td:eq(4)").text());
    $("#hcEntitledClass").val($row.find("td:eq(5)").text());
    $("#hcTravelledClass").val($row.find("td:eq(6)").text());
    $("#hcEntitledFare").val($row.find("td:eq(7)").text());

    $row.remove();
    refreshHcNumbers();

    $("#hcDate, #hcFrom, #hcTo").removeClass("is-invalid is-valid");
});





// ========== BILL SECTION (GROSS / NET) ==========

function recalcBillSection() {
    const totalDA = parseFloat($("#totalDailyAllowance").text().replace(/[₹ ,]/g, "")) || 0;
    const totalAE = parseFloat($("#totalActualExpenses").text().replace(/[₹ ,]/g, "")) || 0;
    const advance = parseFloat($("#advanceAmount").val()) || 0;

    // 🔹 Gross = Total Daily Allowance + Total Actual Expenses
    const gross = totalDA + totalAE;
    $("#grossAmount").val(gross.toFixed(2));

// Prevent advance entry when no expenses exist
    if (gross <= 0) {
        $("#advanceAmount").val("");
        $("#advanceAmount").prop("disabled", true);
        $("#advanceWarning").show();
        $("#netAmount").val("0.00");
        return;
    } else {
        $("#advanceAmount").prop("disabled", false);
        $("#advanceWarning").hide();
    }

    let net = gross - advance;

    // Block negative net values
    if (net < 0) {
        net = gross;
        $("#advanceAmount").val(gross.toFixed(2));
    }

    $("#netAmount").val(net.toFixed(2));
}


// ========== DAILY ALLOWANCE ==========


function validateDaInputs() {
    let valid = true;

    const $days = $("#daDays");
    const $amount = $("#daAmount");

    const days = parseFloat($days.val());
    const amount = parseFloat($amount.val());

    // Validate Days
    if (!days || days <= 0) {
        markInvalid($days);
        valid = false;
    } else {
        markValid($days);
    }

    // Validate Amount
    if (!amount || amount <= 0) {
        markInvalid($amount);
        valid = false;
    } else {
        markValid($amount);
    }

    return valid;
}


// 🔹 Live Validation while typing
$("#daDays, #daAmount").on("input change blur", function () {
    validateDaInputs();
});

function recalcDailyAllowanceTotal() {
    let total = 0;

    $("#daTableBody tr.da-row").each(function () {
        const days = parseFloat($(this).find("td:eq(1)").text()) || 0;
        const amt = parseFloat($(this).find("td:eq(2)").text()) || 0;
        const rowTotal = days * amt;

        $(this).find("td:eq(3)").text(rowTotal.toFixed(2));
        total += rowTotal;
    });

    $("#totalDailyAllowance").text(`₹ ${total.toFixed(2)}`);

    recalcBillSection(); // trigger Bill Section Validation Display
}

let daEditIndex = -1;

// ➕ Add Daily Allowance Row
$("#addDaBtn").on("click", function () {
    if (!validateDaInputs()) {
        scrollToFirstError();
        return;
    }

    const days = parseFloat($("#daDays").val());
    const amt = parseFloat($("#daAmount").val());
    const rowTotal = (days * amt).toFixed(2);

    $("#daTableBody .no-data").remove();

    $("#daTableBody").append(`
        <tr class="da-row">
            <td></td>
            <td>${days}</td>
            <td>${amt}</td>
            <td class="da-total">${rowTotal}</td>
            <td>
                <button type="button" class="action-btn da-edit">Edit</button>
                <button type="button" class="action-btn da-del">Delete</button>
            </td>
        </tr>
    `);

    refreshDaNumbers();
    clearDaForm();
    $("#daDays, #daAmount").removeClass("is-valid is-invalid"); // remove highlight
    recalcDailyAllowanceTotal();
});

// 🔹 Refresh Serial #
function refreshDaNumbers() {
    $("#daTableBody tr.da-row").each((i, row) =>
        $(row).find("td:first").text(i + 1)
    );
}



$("#addDaBtn").on("click", function () {
    const days = parseFloat($("#daDays").val()) || 0;
    const amt = parseFloat($("#daAmount").val()) || 0;

    if (!days && !amt) {
                return;
    }

    const rowTotal = (days * amt).toFixed(2);

    $("#daTableBody .no-data").remove();

    $("#daTableBody").append(`
        <tr class="da-row">
            <td></td>
            <td>${days}</td>
            <td>${amt}</td>
            <td class="da-total">${rowTotal}</td>
            <td>
                <button type="button" class="action-btn da-edit">Edit</button>
                <button type="button" class="action-btn da-del">Delete</button>
            </td>
        </tr>
    `);

    refreshDaNumbers();
    clearDaForm();
    recalcDailyAllowanceTotal();
});


function clearDaForm() {
    $("#daDays").val("");
    $("#daAmount").val("");
}

$(document).on("click", ".da-del", function () {
    $(this).closest("tr").remove();
    refreshDaNumbers();

    if ($("#daTableBody tr.da-row").length === 0) {
        $("#daTableBody").html(`
            <tr class="no-data">
                <td colspan="6" style="text-align:center;color:#888;padding:12px;">
                    No Daily Allowance added yet.
                </td>
            </tr>
        `);
    }

    recalcDailyAllowanceTotal();
});

$(document).on("click", ".da-edit", function () {
    const $row = $(this).closest("tr");
    daEditIndex = $row.index();

    $("#daDays").val($row.find("td:eq(1)").text());
    $("#daAmount").val($row.find("td:eq(2)").text());

    $row.remove();
    refreshDaNumbers();
    recalcDailyAllowanceTotal();
});

// ----------------- STEPPER / NAVIGATION -----------------
function showStep(step) {
    $(".step-content").removeClass("active")
        .filter(`[data-step="${step}"]`).addClass("active");

    $(".step").removeClass("active");
    $(".step").each(function () {
        const s = parseInt($(this).data("step"), 10);
        $(this).toggleClass("completed", s < step);
    });

    $(`.step[data-step="${step}"]`).addClass("active");

    $("#prevBtn").prop("disabled", step === 1);
    $("#nextBtn").toggle(step < totalSteps);
    $("#submitBtn").toggle(step === totalSteps);
}

$(document).on("click", ".step", function () {
    const targetStep = parseInt($(this).data("step"), 10);
    if (targetStep > currentStep) {
        // moving forward -> validate
        if (!validateCurrentStep()) return;
    }
    currentStep = targetStep;
    showStep(currentStep);
});

$("#prevBtn").on("click", function () {
    if (currentStep > 1) {
        currentStep--;
        showStep(currentStep);
    }
});

$("#nextBtn").on("click", function () {
    //if (!validateCurrentStep()) return;
    if (currentStep < totalSteps) {
        currentStep++;
        showStep(currentStep);
    }
});


// -----------------Collapsible -----------------------

$(document).on("click", ".collapsible-header", function () {
    const section = $(this).closest(".collapsible-section");
    section.toggleClass("active");
});


// ----------------- VALIDATION LAYER -----------------

function markInvalid($input) {
    $input.removeClass("is-valid").addClass("is-invalid");
    $input.closest(".form-group").addClass("invalid");
}

function markValid($input) {
    $input.removeClass("is-invalid").addClass("is-valid");
    $input.closest(".form-group").removeClass("invalid");
}

function validateField($input) {
    const isRequired = $input.prop("required");
    if (!isRequired) return true;

    const type = $input.attr("type");

    // 🔹 Handle Radio Groups
    if (type === "radio") {
        const name = $input.attr("name");
        const group = $(`input[name='${name}']`);
        const checked = group.is(":checked");

        if (!checked) {
            markInvalid(group.first());
            return false;
        }

        markValid(group.first());
        return true;
    }

    // 🔹 Regular Input Validation
    const val = ($input.val() || "").toString().trim();
    if (!val) {
        markInvalid($input);
        return false;
    }

    markValid($input);
    return true;
}

function clearJourneyValidation() {
    $("#journeyFormCard input, #journeyFormCard select, #journeyFormCard textarea")
        .removeClass("is-invalid is-valid");
    $("#journeyFormCard .form-group").removeClass("invalid");
}

function validateContainer($container) {
    let valid = true;
    $container.find("input[required], select[required], textarea[required]").each(function () {
        if (!validateField($(this))) valid = false;
    });
    return valid;
}

$("body").on("blur change", "input[required], select[required], textarea[required]", function () {
    validateField($(this));
});

function scrollToFirstError() {
    const $first = $(".is-invalid").first();
    if ($first.length) {
        $("html, body").animate({
            scrollTop: $first.offset().top - 100
        }, 400);
    }
}

// Rail - Show extra reason field
$("input[name='railYesNo']").on("change", function () {
    const show = $(this).val() === "Yes";
    $(".rail-only").toggleClass("hidden", !show);

    $("#railClass, #railReturnAvailable")
        .prop("required", show)
        .removeClass("is-valid is-invalid");
});


function validateStep1() {
    $("#step1Error").hide();

    let valid = true;

    // Employee ID must be entered
    if (!validateField($("#employeeId"))) {
        valid = false;
    }

    // At least one journey row required
    const journeysCount = $("#journeyTableBody tr.journey-row").length;
    if (journeysCount === 0) {
        valid = false;
        $("#step1Error").show();
    }

    if (!valid) scrollToFirstError();
    return valid;
}

function validateStep4() {
    let valid = true;
    // all fields optional for now
    return valid;
}

function showError($input, message) {
    const $group = $input.closest(".form-group");
    markInvalid($input);
    $group.find(".field-error").text(message).show();
}

function hideError($input) {
    const $group = $input.closest(".form-group");
    markValid($input);
    $group.find(".field-error").hide();
}

function validateFieldWithMessage($input, message) {
    const value = ($input.val() || "").trim();
    if (!value) {
        showError($input, message);
        return false;
    }
    hideError($input);
    return true;
}

function validateStep2() {
    let valid = true;

    // Air
    if (!$("input[name='airYesNo']:checked").length) {
        showError($("input[name='airYesNo']").first(), "Required");
        valid = false;
    } else {
        hideError($("input[name='airYesNo']").first());
    }

    // Rail
    const railSelected = $("input[name='railYesNo']:checked").val();
    if (!$("input[name='railYesNo']:checked").length) {
        showError($("input[name='railYesNo']").first(), "Required");
        valid = false;
    } else hideError($("input[name='railYesNo']").first());

    if (railSelected === "Yes") {
        valid &= validateFieldWithMessage($("#railClass"), "Enter train type");
        valid &= validateFieldWithMessage($("#railReturnAvailable"), "Required");
    }

    // Road
    valid &= validateFieldWithMessage($("#roadModeUsed"), "Required");

    if (!valid) scrollToFirstError();
    return !!valid;
}

function validateStep3() {
    let valid = true;
    return valid;
}

function validateCurrentStep() {
    switch (currentStep) {
        case 1: return validateStep1();
        case 2: return validateStep2();
        case 3: return validateStep3();
        case 4: return validateStep4();
        case 5: return true;
        default: return true;
    }
}


// ----------------- STEP-1 EMPLOYEE FETCH MOCK -----------------
// Global Base URL
const BASE_URL = "https://adminiot.dgtrak.online/PatientMonitoringTrl_API";

// Function: Fetch Claim History of Employee
function fetchEmployeeClaims(empId) {
    $.ajax({
        url: `${BASE_URL}/api/travelclaim/employee/${empId}`,
        type: "GET",
        success: function (claims) {
            const body = $("#prevClaimsBody");
            body.empty();

            if (!claims || claims.length === 0) {
                body.html(
                    `<tr class="no-data"><td colspan="7" class="text-center">No claims found.</td></tr>`
                );
                return;
            }

            claims.forEach((c, i) => {
                body.append(`
                    <tr>
                        <td>${i + 1}</td>
                        <td>${c.ClaimId}</td>
                        <td>${c.DepartureFrom}</td>
                        <td>${c.ArrivalTo}</td>
                        <td>${c.FareFee}</td>
                        <td>${c.status || "Pending"}</td>
                        <td>
                            <button type="button" class="action-btn edit-claim" data-id="${c.ClaimId}">Edit</button>
                        </td>
                    </tr>
                `);
            });
        },
        error: function () {
            alert("Error loading claim history.");
        }
    });
}

// Utility: Format date YYYY-MM-DD → DD-MMM-YYYY
function formatDate(dateStr) {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-GB");
}


// ----------------- JOURNEYS (STEP 1) -----------------
let journeyEditingIndex = -1;

function RefreshJourneyNumbers() {
    $("#journeyTableBody tr.journey-row").each((i, row) => $(row).find("td:first").text(i + 1));
}

function collectJourneyInputs() {
    return {
        depDate: $("#depDate").val(),
        depTime: $("#depTime").val(),
        depFrom: $("#depFrom").val(),
        arrDate: $("#arrDate").val(),
        arrTime: $("#arrTime").val(),
        arrTo: $("#arrTo").val(),
        modeClass: $("#modeClass").val(),
        fare: $("#farePaid").val(),
        distance: $("#distanceKm").val(),
        days: $("#durationDays").val(),
        hours: $("#durationHours").val(),
        purpose: $("#purpose").val()
    };
}

function ClearJourneyForm() {
    $("#journeyFormCard input[type='text'], #journeyFormCard input[type='number'], #journeyFormCard input[type='date'], #journeyFormCard input[type='time'], #journeyFormCard textarea")
        .val("")
        .removeClass("is-valid is-invalid");
    $("#journeyFormCard .form-group").removeClass("invalid");
}

function AddJourneyRow(data) {
    $("#journeyTableBody .no-data").remove();
    const row = `
    <tr class="journey-row">
        <td></td>
        <td>${data.depDate} ${data.depTime}</td>
        <td>${data.depFrom}</td>
        <td>${data.arrDate} ${data.arrTime}</td>
        <td>${data.arrTo}</td>
        <td>${data.modeClass}</td>
        <td>${data.fare}</td>
        <td>${data.distance}</td>
        <td>${data.days}</td>
        <td>${data.hours}</td>
        <td>${data.purpose}</td>
        <td>
            <button type="button" class="action-btn action-edit">Edit</button>
            <button type="button" class="action-btn action-delete">Delete</button>
        </td>
    </tr>
    `;
    $("#journeyTableBody").append(row);
    RefreshJourneyNumbers();

    if ($("#journeyTableBody tr.journey-row").length > 0) {
        $("#step1Error").hide();
    }
}

function LoadJourneyToForm($row) {
    const cols = $row.children("td");
    const depParts = (cols.eq(1).text() || "").split(" ");
    const arrParts = (cols.eq(3).text() || "").split(" ");

    $("#depDate").val(depParts[0] || "");
    $("#depTime").val(depParts[1] || "");
    $("#depFrom").val(cols.eq(2).text());
    $("#arrDate").val(arrParts[0] || "");
    $("#arrTime").val(arrParts[1] || "");
    $("#arrTo").val(cols.eq(4).text());
    $("#modeClass").val(cols.eq(5).text());
    $("#farePaid").val(cols.eq(6).text());
    $("#distanceKm").val(cols.eq(7).text());
    $("#durationDays").val(cols.eq(8).text());
    $("#durationHours").val(cols.eq(9).text());
    $("#purpose").val(cols.eq(10).text());
}


// ----------------- JOURNEY DURATION AUTO CALC -----------------
function calculateJourneyDuration() {
    const depDate = $("#depDate").val();
    const depTime = $("#depTime").val();
    const arrDate = $("#arrDate").val();
    const arrTime = $("#arrTime").val();

    if (!depDate || !depTime || !arrDate || !arrTime) return;

    const depDT = new Date(`${depDate}T${depTime}`);
    const arrDT = new Date(`${arrDate}T${arrTime}`);

    if (arrDT <= depDT) {
        $("#durationDays").val("");
        $("#durationHours").val("");
        alert("Arrival must be greater than Departure!");
        return;
    }

    const diffMs = arrDT - depDT;
    const totalHours = diffMs / (1000 * 60 * 60);

    const days = Math.floor(totalHours / 24);
    const hours = Math.round(totalHours % 24);

    $("#durationDays").val(days);
    $("#durationHours").val(hours);
}

// Trigger when user changes any date/time fields
$("#depDate, #depTime, #arrDate, #arrTime")
    .on("change blur", calculateJourneyDuration);


$("#addJourneyBtn").on("click", function () {
    const $form = $("#journeyFormCard");
    if (!validateContainer($form)) {
        scrollToFirstError();
        return;
    }

    // ensure duration is calculated just before reading values
    calculateJourneyDuration();

    const data = collectJourneyInputs();
    AddJourneyRow(data);
    ClearJourneyForm();
    clearJourneyValidation();
    $("#step1Error").hide();
});

$(document).on("click", ".action-edit", function () {
    const $row = $(this).closest("tr");
    journeyEditingIndex = $row.index();
    LoadJourneyToForm($row);

    $("#journeyFormTitle").text("Edit Journey");
    $("#addJourneyBtn").hide();
    $("#saveJourneyBtn, #cancelEditBtn").show();
});

$("#saveJourneyBtn").on("click", function () {
    const $form = $("#journeyFormCard");
    if (!validateContainer($form)) {
        scrollToFirstError();
        return;
    }

    calculateJourneyDuration();

    const data = collectJourneyInputs();
    const $row = $("#journeyTableBody tr").eq(journeyEditingIndex);

    $row.find("td").eq(1).text(`${data.depDate} ${data.depTime}`);
    $row.find("td").eq(2).text(data.depFrom);
    $row.find("td").eq(3).text(`${data.arrDate} ${data.arrTime}`);
    $row.find("td").eq(4).text(data.arrTo);
    $row.find("td").eq(5).text(data.modeClass);
    $row.find("td").eq(6).text(data.fare);
    $row.find("td").eq(7).text(data.distance);
    $row.find("td").eq(8).text(data.days);
    $row.find("td").eq(9).text(data.hours);
    $row.find("td").eq(10).text(data.purpose);

    journeyEditingIndex = -1;
    ClearJourneyForm();
    clearJourneyValidation();
    $("#journeyFormTitle").text("Add Journey");
    $("#addJourneyBtn").show();
    $("#saveJourneyBtn, #cancelEditBtn").hide();
});

$("#cancelEditBtn").on("click", function () {
    journeyEditingIndex = -1;
    ClearJourneyForm();
    clearJourneyValidation();
    $("#journeyFormTitle").text("Add Journey");
    $("#addJourneyBtn").show();
    $("#saveJourneyBtn, #cancelEditBtn").hide();
});

$(document).on("click", ".action-delete", function () {
    $(this).closest("tr").remove();
    RefreshJourneyNumbers();
    if ($("#journeyTableBody tr.journey-row").length === 0) {
        $("#journeyTableBody").html(`
        <tr class="no-data">
            <td colspan="12" style="text-align:center;color:#888;padding:12px;">
                No journeys added yet.
            </td>
        </tr>
        `);

        $("#step1Error").show();
    }
});


// ----------------- STEP-2 CRUD: HOTEL STAYS -----------------

$(document).on("blur change", "#hotelFormCard input", function () {
    const $input = $(this);
    const val = ($input.val() || "").trim();

    if (!val) {
        $input.addClass("is-invalid");
        $input.closest(".form-group").find(".field-error").show();
    } else {
        $input.removeClass("is-invalid");
        $input.closest(".form-group").find(".field-error").hide();
    }
});

let hotelEditIndex = -1;

function refreshHotelNumbers() {
    $("#hotelTableBody tr.hotel-row").each((i, row) => $(row).find("td:first").text(i + 1));
}

function collectHotelInputs() {
    return {
        from: $("#hotelFromDate").val(),
        to: $("#hotelToDate").val(),
        name: $("#hotelName").val(),
        rate: $("#hotelRate").val(),
        total: $("#hotelTotal").val()
    };
}

function clearHotelForm() {
    $("#hotelFormCard").find("input").val("");
}

$("#addHotelBtn").on("click", function () {

    let isValid = true;
    const $from = $("#hotelFromDate");
    const $to = $("#hotelToDate");

    const fromDate = new Date($from.val());
    const toDate = new Date($to.val());

    // Validate empty fields
    $("#hotelFormCard input").each(function () {
        const $input = $(this);
        const val = ($input.val() || "").trim();

        if (!val) {
            isValid = false;
            $input.addClass("is-invalid");
            $input.closest(".form-group").find(".field-error").show();
        } else {
            $input.removeClass("is-invalid").addClass("is-valid");
            $input.closest(".form-group").find(".field-error").hide();
        }
    });

    // Validate date range
    if ($from.val() && $to.val() && toDate < fromDate) {
        isValid = false;
        $to.addClass("is-invalid");
        $to.closest(".form-group").find(".field-error")
            .text("To Date cannot be earlier than From Date")
            .show();
        scrollToFirstError();
        return;
    }

    if (!isValid) {
        scrollToFirstError();
        return;
    }

    const d = collectHotelInputs();
    $("#hotelTableBody .no-data").remove();

    $("#hotelTableBody").append(`
        <tr class="hotel-row">
            <td></td>
            <td>${d.from}</td>
            <td>${d.to}</td>
            <td>${d.name}</td>
            <td>${d.rate}</td>
            <td>${d.total}</td>
            <td>
                <button type="button" class="action-btn hotel-edit">Edit</button>
                <button type="button" class="action-btn hotel-del">Delete</button>
            </td>
        </tr>
    `);

    refreshHotelNumbers();
    clearHotelForm();

    // 👉 Remove green valid highlight after success
    $("#hotelFormCard input").removeClass("is-valid is-invalid");
    $("#hotelFormCard .field-error").hide();
});

$(document).on("click", ".hotel-edit", function () {
    const $row = $(this).closest("tr");
    hotelEditIndex = $row.index();
    const cols = $row.children("td");
    $("#hotelFromDate").val(cols.eq(1).text());
    $("#hotelToDate").val(cols.eq(2).text());
    $("#hotelName").val(cols.eq(3).text());
    $("#hotelRate").val(cols.eq(4).text());
    $("#hotelTotal").val(cols.eq(5).text());
    $("#addHotelBtn").hide();
    $("#saveHotelBtn, #cancelHotelBtn").show();
});

$("#saveHotelBtn").on("click", () => {
    const d = collectHotelInputs();
    const $row = $("#hotelTableBody tr").eq(hotelEditIndex);
    $row.find("td").eq(1).text(d.from);
    $row.find("td").eq(2).text(d.to);
    $row.find("td").eq(3).text(d.name);
    $row.find("td").eq(4).text(d.rate);
    $row.find("td").eq(5).text(d.total);
    hotelEditIndex = -1;
    clearHotelForm();
    $("#addHotelBtn").show();
    $("#saveHotelBtn, #cancelHotelBtn").hide();
});

$(document).on("click", ".hotel-del", function () {
    $(this).closest("tr").remove();
    refreshHotelNumbers();
    if ($("#hotelTableBody tr.hotel-row").length === 0) {
        $("#hotelTableBody").html(`<tr class="no-data"><td colspan="7" style="text-align:center;">No hotel records added yet.</td></tr>`);
    }
});

$("#cancelHotelBtn").on("click", () => {
    hotelEditIndex = -1;
    clearHotelForm();
    $("#addHotelBtn").show();
    $("#saveHotelBtn, #cancelHotelBtn").hide();
});


// ----------------- STEP-3 CRUD: HIGHER CLASS -----------------
let hcEditIndex = -1;

function refreshHcNumbers() {
    $("#hcTableBody tr.hc-row").each((i, row) => $(row).find("td:first").text(i + 1));
}

function collectHcInputs() {
    return {
        date: $("#hcDate").val(),
        from: $("#hcFrom").val(),
        to: $("#hcTo").val(),
        mode: $("#hcMode").val(),
        entitledClass: $("#hcEntitledClass").val(),
        travelledClass: $("#hcTravelledClass").val(),
        entitledFare: $("#hcEntitledFare").val()
    };
}

function clearHcForm() {
    $("#hcFormCard").find("input").val("");
}

$("#addHcBtn").on("click", function () {

    let isValid = true;

    // Validate only required fields
    const requiredFields = ["#hcDate", "#hcFrom", "#hcTo"];

    requiredFields.forEach(selector => {
        const $input = $(selector);
        const val = ($input.val() || "").trim();

        if (!val) {
            isValid = false;
            $input.addClass("is-invalid").removeClass("is-valid");
            $input.closest(".form-group").find(".field-error").show();
        } else {
            $input.removeClass("is-invalid").addClass("is-valid");
            $input.closest(".form-group").find(".field-error").hide();
        }
    });

    if (!isValid) {
        scrollToFirstError();
        return;
    }

    const d = collectHcInputs();

    $("#hcTableBody .no-data").remove();

    $("#hcTableBody").append(`
        <tr class="hc-row">
            <td></td>
            <td>${d.date}</td>
            <td>${d.from}</td>
            <td>${d.to}</td>
            <td>${d.mode}</td>
            <td>${d.entitledClass}</td>
            <td>${d.travelledClass}</td>
            <td>${d.entitledFare}</td>
            <td>
                <button type="button" class="action-btn hc-edit">Edit</button>
                <button type="button" class="action-btn hc-del">Delete</button>
            </td>
        </tr>
    `);

    refreshHcNumbers();
    clearHcForm();

$("#hcFormCard input").removeClass("is-invalid is-valid");
$("#hcFormCard .field-error").hide();

});

// Live validation for Higher Class Journey required fields
$("#hcDate, #hcFrom, #hcTo").on("input change blur", function () {
    const $input = $(this);
    const val = ($input.val() || "").trim();
    const $error = $input.closest(".form-group").find(".field-error");

    if (!val) {
        $input.addClass("is-invalid").removeClass("is-valid");
        $error.show();
    } else {
        $input.removeClass("is-invalid").addClass("is-valid");
        $error.hide();
    }
});


$(document).on("click", ".hc-del", function () {
    $(this).closest("tr").remove();
    refreshHcNumbers();
    if ($("#hcTableBody tr.hc-row").length === 0) {
        $("#hcTableBody").html(`<tr class="no-data"><td colspan="9" style="text-align:center;">No higher class journeys.</td></tr>`);
    }
});


// ----------------- STEP-3 CRUD: ROAD BETWEEN RAIL -----------------
let rrEditIndex = -1;
function validateRrForm() {
    let valid = true;

    // Reset states
    $("#rrFormCard input").each(function () {
        $(this).removeClass("is-invalid is-valid");
        $(this).closest(".form-group").removeClass("invalid");
        $(this).closest(".form-group").find(".field-error").hide();
    });

    const date = $("#rrDate").val();
    const from = $("#rrFrom").val().trim();
    const to = $("#rrTo").val().trim();

    // Required validations
    if (!date) {
        markInvalid($("#rrDate"));
        valid = false;
    }
    if (!from) {
        markInvalid($("#rrFrom"));
        valid = false;
    }
    if (!to) {
        markInvalid($("#rrTo"));
        valid = false;
    }

    // Date cannot be in future wrongly applied (if needed)
    const D = new Date(date);
    if (date && D > new Date()) {
        showError($("#rrDate"), "Future date not allowed");
        valid = false;
    }

    return valid;
}

function collectRrInputs() {
    return {
        date: $("#rrDate").val(),
        fromPlace: $("#rrFrom").val().trim(),
        toPlace: $("#rrTo").val().trim(),
        farePaid: $("#rrFare").val() || 0,
        remarks: $("#rrRemarks").val().trim()
    };
}

function clearRrForm() {
    $("#rrFormCard input").val("");
    $("#rrFormCard input").removeClass("is-valid is-invalid");
    $("#rrFormCard .form-group").removeClass("invalid");
}

// LIVE validation on input change
$("#rrFormCard input").on("input change", function () {
    validateRrForm();
});

// ADD Road Journey
$("#addRrBtn").on("click", function () {

    if (!validateRrForm()) {
        scrollToFirstError();
        return;
    }

    const d = collectRrInputs();
    $("#rrTableBody .no-data").remove();

    $("#rrTableBody").append(`
        <tr class="rr-row">
            <td></td>
            <td>${d.date}</td>
            <td>${d.fromPlace}</td>
            <td>${d.toPlace}</td>
            <td>${d.farePaid}</td>
            <td>${d.remarks}</td>
            <td>
                <button type="button" class="action-btn rr-edit">Edit</button>
                <button type="button" class="action-btn rr-del">Delete</button>
            </td>
        </tr>
    `);

    refreshRrNumbers();
    clearRrForm();
});

// REFRESH numbering
function refreshRrNumbers() {
    $("#rrTableBody tr.rr-row").each((i, row) => $(row).find("td:first").text(i + 1));
}

// DELETE Road Journey
$(document).on("click", ".rr-del", function () {
    $(this).closest("tr").remove();
    refreshRrNumbers();

    if ($("#rrTableBody tr.rr-row").length === 0) {
        $("#rrTableBody").html(`
            <tr class="no-data">
                <td colspan="7" style="text-align:center;color:#888;padding:12px;">
                    No road journeys added yet.
                </td>
            </tr>`);
    }
});

// EDIT Road Journey
$(document).on("click", ".rr-edit", function () {
    const $row = $(this).closest("tr");
    rrEditIndex = $row.index();

    $("#rrDate").val($row.find("td:eq(1)").text());
    $("#rrFrom").val($row.find("td:eq(2)").text());
    $("#rrTo").val($row.find("td:eq(3)").text());
    $("#rrFare").val($row.find("td:eq(4)").text());
    $("#rrRemarks").val($row.find("td:eq(5)").text());

    $row.remove();
    refreshRrNumbers();
    validateRrForm();
});



// ----------------- GENERIC OLD DA/AE ADD-ROW (kept, unused now) -----------------
$(".add-row-btn").on("click", function () {
    const targetSelector = $(this).data("target");
    const $tbody = $(targetSelector);
    const $firstRow = $tbody.find("tr:first");
    const $newRow = $firstRow.clone(true);

    $newRow.find("input").val("").removeClass("is-valid is-invalid");
    $tbody.append($newRow);

    $tbody.find("tr").each(function (i) {
        $(this).find("td:first").text(i + 1);
    });

    recalcTotals();
});

$(document).on("click", "#daTableBody .delete-row", function () {
    const $tbody = $("#daTableBody");
    if ($tbody.find("tr").length > 1) {
        $(this).closest("tr").remove();
        $tbody.find("tr").each(function (i) {
            $(this).find("td:first").text(i + 1);
        });
        recalcTotals();
    } else {
        alert("At least one Daily Allowance row is required.");
    }
});

$(document).on("click", "#aeTableBody .delete-row", function () {
    const $tbody = $("#aeTableBody");
    if ($tbody.find("tr").length > 1) {
        $(this).closest("tr").remove();
        $tbody.find("tr").each(function (i) {
            $(this).find("td:first").text(i + 1);
        });
        recalcTotals();
    } else {
        alert("At least one Actual Expenses row is required.");
    }
});

function recalcTotals() {
    let daTotal = 0;
    $("#daTableBody tr").each(function () {
        const amt = asNumber($(this).find("td:eq(3) input").val());
        daTotal += amt;
    });
    $("#totalDailyAllowance").text(`₹ ${daTotal.toFixed(2)}`);

    let aeTotal = 0;
    $("#aeTableBody tr").each(function () {
        const amt = asNumber($(this).find("td:eq(2) input").val());
        aeTotal += amt;
    });
    $("#totalActualExpenses").text(`₹ ${aeTotal.toFixed(2)}`);
}

$(document).on("input", "#daTableBody input, #aeTableBody input", recalcTotals);


// ----------------- SIGNATURE UPLOAD LOGIC -----------------
$(function () {
    $(".upload-box").each(function () {
        const box = $(this);
        const target = box.data("target");
        const preview = $("#" + target + "Preview");

        function handleFiles(files) {
            const file = files[0];
            if (!file) return;

            signatureFiles[target] = file;

            const reader = new FileReader();
            reader.onload = function (e) {
                preview.attr("src", e.target.result).show();
            };
            reader.readAsDataURL(file);

            box.find("p").text(file.name);
            box.closest(".signature-card").removeClass("invalid");
        }

        box.on("click", function () {
            $("<input type='file' accept='image/*'>")
                .on("change", function () { handleFiles(this.files); })
                .trigger("click");
        });

        box.on("dragover", function (e) {
            e.preventDefault();
            box.addClass("drag-over");
        });

        box.on("dragleave", function () {
            box.removeClass("drag-over");
        });

        box.on("drop", function (e) {
            e.preventDefault();
            box.removeClass("drag-over");
            handleFiles(e.originalEvent.dataTransfer.files);
        });
    });
});


// ----------------- FILE UPLOAD LOGIC (STEP 5) -----------------
$(function () {
    const $fileInput = $("#supportDocs");
    const $dropZone = $("#fileDropZone");
    const $cardsContainer = $("#fileCardsContainer");

    $("#browseFilesBtn, #fileDropZone").on("click", function (e) {
        if ($(e.target).is("button")) return;
        $fileInput.trigger("click");
    });

    $fileInput.on("change", function () {
        const files = Array.from(this.files || []);
        addFiles(files);
        this.value = "";
    });

    $dropZone.on("dragover", function (e) {
        e.preventDefault();
        e.stopPropagation();
        $dropZone.addClass("dragover");
    });

    $dropZone.on("dragleave dragend", function (e) {
        e.preventDefault();
        e.stopPropagation();
        $dropZone.removeClass("dragover");
    });

    $dropZone.on("drop", function (e) {
        e.preventDefault();
        e.stopPropagation();
        $dropZone.removeClass("dragover");
        const dt = e.originalEvent.dataTransfer;
        if (!dt || !dt.files) return;
        const files = Array.from(dt.files);
        addFiles(files);
    });

    $(document).on("click", ".file-remove-btn", function () {
        const index = $(this).data("index");
        selectedFiles.splice(index, 1);
        renderFileCards();
    });

    function addFiles(filesArray) {
        if (!filesArray || filesArray.length === 0) return;

        for (const file of filesArray) {
            if (selectedFiles.length >= 9) {
                alert("Maximum 9 files allowed. Extra files are ignored.");
                break;
            }
            selectedFiles.push(file);
        }

        renderFileCards();
    }

    function renderFileCards() {
        $cardsContainer.empty();

        if (selectedFiles.length === 0) {
            $cardsContainer.html(
                '<div class="no-files">No files uploaded yet. Drop files above or click "Browse Files".</div>'
            );
            return;
        }

        selectedFiles.forEach(function (file, index) {
            const sizeKB = (file.size / 1024).toFixed(1);
            let ext = file.name.split(".").pop().toUpperCase();

            const card = $('<div class="file-card"></div>');
            const left = $('<div class="file-card-left"></div>');
            const icon = $('<div class="file-icon">📎</div>');
            const info = $('<div class="file-info"></div>');
            const name = $('<div class="file-name"></div>').text((index + 1) + ". " + file.name);
            const meta = $('<div class="file-meta"></div>').text(sizeKB + " KB • " + ext);

            info.append(name, meta);
            left.append(icon, info);

            const removeBtn = $('<button class="file-remove-btn" type="button">Remove</button>');
            removeBtn.attr("data-index", index);

            card.append(left, removeBtn);
            $cardsContainer.append(card);
        });
    }
});


// ----------------- DATA COLLECTION & FINAL SUBMIT -----------------
function collectFormData() {
    const employeeId = Number($("#employeeId").val());

    const journeys = [];
    $("#journeyTableBody tr.journey-row").each(function () {
        const cols = $(this).children("td");
        const dep = (cols.eq(1).text() || "").trim().split(" ");
        const arr = (cols.eq(3).text() || "").trim().split(" ");

        journeys.push({
            DepartureDate: dep[0] || null,
            DepartureTime: dep[1] || null,
            DepartureFrom: cols.eq(2).text(),
            ArrivalDate: arr[0] || null,
            ArrivalTime: arr[1] || null,
            ArrivalTo: cols.eq(4).text(),
            ModeAndClass: cols.eq(5).text(),
            FarePaid: asNumber(cols.eq(6).text()),
            DistanceKm: asNumber(cols.eq(7).text()),
            DurationDays: asNumber(cols.eq(8).text()),
            DurationHours: asNumber(cols.eq(9).text()),
            PurposeOfJourney: cols.eq(10).text()
        });
    });

    const journeyModes = {
        ModeOfJourneyInAir: $("input[name='airYesNo']:checked").val() === "Yes",
        ExchangeVoucherArrangedByOffice: $("#airVoucherOffice").val(),
        TicketExchangeVoucherArrangedBy: $("#airArrangedBy").val(),

        ModeOfJourneyInRail: $("input[name='railYesNo']:checked").val() === "Yes",
        TrainTravelType: $("#railClass").val(),
        ReturnTicketsAvailable: $("#railReturnAvailable").val(),
        ReturnTicketsPurchasedReason: $("#railReturnReason").val(),

        RoadConveyanceMode: $("#roadModeUsed").val(),

        DateOfAbsenceFromPlace: $("#absenceFromDate").val(),
        NotInCampOnSundaysAndHolidays: $("#notInCamp").val(),
        RestrictedHolidaysAndCasualLeave: $("#restrictedHolidays").val(),

        BoardOnly: $("#boardOnly").val(),
        LodgingOnly: $("#lodgingOnly").val(),
        BoardingAndLodging: $("#boardingLodging").val()
    };

    const hotelStays = [];
    $("#hotelTableBody tr.hotel-row").each(function () {
        const cols = $(this).children("td");
        hotelStays.push({
            StayFrom: cols.eq(1).text(),
            StayTo: cols.eq(2).text(),
            HotelName: cols.eq(3).text(),
            DailyRate: asNumber(cols.eq(4).text()),
            TotalAmount: asNumber(cols.eq(5).text())
        });
    });

    const higherClassJourneys = [];
    $("#hcTableBody tr.hc-row").each(function () {
        const cols = $(this).children("td");
        higherClassJourneys.push({
            JourneyDate: cols.eq(1).text(),
            PlaceFrom: cols.eq(2).text(),
            PlaceTo: cols.eq(3).text(),
            ConveyanceMode: cols.eq(4).text(),
            EntitledClass: cols.eq(5).text(),
            ActualClass: cols.eq(6).text(),
            FareEntitled: asNumber(cols.eq(7).text())
        });
    });

    const roadJourneysBetweenRailPlaces = [];
    $("#rrTableBody tr.rr-row").each(function () {
        const cols = $(this).children("td");
        roadJourneysBetweenRailPlaces.push({
            JourneyDate: cols.eq(1).text(),
            PlaceFrom: cols.eq(2).text(),
            PlaceTo: cols.eq(3).text(),
            FarePaid: asNumber(cols.eq(4).text()),
            Remarks: cols.eq(5).text()
        });
    });

    // ---- Allowance Summary (includes A = NetEntitlement) ----
    const allowanceSummary = {
        NetEntitlement: asNumber($("#netEntitlement").val()),
        FareAndMileage: {
            RailAirBusSteamerFare: asNumber($("#railAirBusSteamerFare").val()),
            RoadMileageKms: asNumber($("#roadMileageKms").val()),
            RoadMileageRatePaisePerKm: asNumber($("#roadMileageRate").val())
        },
        DailyAllowance: $("#daTableBody tr.da-row").map(function () {
            const days = asNumber($(this).find("td:eq(1)").text());
            const ratePerDay = asNumber($(this).find("td:eq(2)").text());
            const totalAmount = asNumber($(this).find("td:eq(3)").text());
            return {
                Days: days,
                RatePerDay: ratePerDay,
                TotalAmount: totalAmount
            };
        }).get(),
        ActualExpenses: $("#aeTableBody tr.ae-row").map(function () {
            return {
                Description: $(this).find("td:eq(1)").text(),
                Amount: asNumber($(this).find("td:eq(2)").text())
            };
        }).get()
    };

    const daTotal = allowanceSummary.DailyAllowance.reduce((s, x) => s + (x.TotalAmount || 0), 0);
    const aeTotal = allowanceSummary.ActualExpenses.reduce((s, x) => s + (x.Amount || 0), 0);

    const grossAmount = asNumber($("#grossAmount").val());
    const advanceAmount = asNumber($("#advanceAmount").val());
    const netAmount = asNumber($("#netAmount").val());
    const advanceVoucherNo = $("#advanceVoucherNo").val();
    const advanceDate = $("#advanceDate").val();
    const expenditureDebitTo = $("#expenditureDebitTo").val();

    const billSection = {
        NetEntitlement: allowanceSummary.NetEntitlement,   // A (manual)
        ModeOfJourney: journeyModes.ModeOfJourneyInAir ? "Air"
            : (journeyModes.ModeOfJourneyInRail ? "Rail" : "Road"),
        RoadMileageRate: allowanceSummary.FareAndMileage.RoadMileageRatePaisePerKm,

        DailyAllowance: daTotal,
        ActualExpenses: aeTotal,

        GrossAmount: grossAmount,              // Gross = DA + AE
        AdvanceAmount: advanceAmount,
        AdvanceVoucherNo: advanceVoucherNo,
        AdvanceDate: advanceDate,
        ExpenditureDebitTo: expenditureDebitTo,
        NetAmount: netAmount                   // B (auto)
    };

    const documents = selectedFiles.map(file => ({
        FileName: file.name,
        FilePath: "",
        FileSize: file.size,
        FileType: file.type
    }));

    return {
        ClaimId: $("#claimIdHidden").val() || null,
        EmployeeId: employeeId,
        Journeys: journeys,
        JourneyModes: journeyModes,
        HotelStays: hotelStays,
        HigherClassJourneys: higherClassJourneys,
        RoadJourneysBetweenRailPlaces: roadJourneysBetweenRailPlaces,
        AllowanceSummary: allowanceSummary,
        CertificationDate: $("#certificationDate").val(),
        BillSection: billSection,
        UploadedFiles: documents,
        Signatures: {
            billClerkSignature: signatureFiles.billClerkSignature?.name || null,
            counterSignature: signatureFiles.counterSignature?.name || null,
            ddoSignature: signatureFiles.ddoSignature?.name || null,
            controlSignature: signatureFiles.controlSignature?.name || null
        }
    };
}


// ----------------- FILL FORM FROM API -----------------
function fillFormData(data) {
debugger
    if (!data) return;

    $("#claimStatusLabel")
        .text(`Editing Claim #${data.ClaimId}`)
        .addClass("edit-mode")
        .show();

    $("#claimIdHidden").val(data.ClaimId || "");

    $("#employeeId").prop("disabled", true);
    $("#fetchEmployeeBtn").prop("disabled", true);
    $("#newClaimBtn").show();

    $("#employeeDetailsDisplay").show();

    // -------- Journeys --------
    $("#journeyTableBody").empty();
    if (data.Journeys && data.Journeys.length > 0) {
        data.Journeys.forEach(j => {
            $("#journeyTableBody").append(`
                <tr class="journey-row">
                    <td></td>
                    <td>${j.DepartureDate || ""} ${j.DepartureTime || ""}</td>
                    <td>${j.DepartureFrom || ""}</td>
                    <td>${j.ArrivalDate || ""} ${j.ArrivalTime || ""}</td>
                    <td>${j.ArrivalTo || ""}</td>
                    <td>${j.ModeAndClass || ""}</td>
                    <td>${j.FarePaid || ""}</td>
                    <td>${j.DistanceKm || ""}</td>
                    <td>${j.DurationDays || ""}</td>
                    <td>${j.DurationHours || ""}</td>
                    <td>${j.PurposeOfJourney || ""}</td>
                    <td>
                        <button type="button" class="action-btn action-edit">Edit</button>
                        <button type="button" class="action-btn action-delete">Delete</button>
                    </td>
                </tr>
            `);
        });
        RefreshJourneyNumbers();
    } else {
        $("#journeyTableBody").html(`
            <tr class="no-data">
                <td colspan="12" style="text-align:center;color:#888;padding:12px;">
                    No journeys added yet.
                </td>
            </tr>
        `);
    }

    // -------- Journey Modes --------
    if (data.JourneyModes) {
        const jm = data.JourneyModes;

        $(`input[name='airYesNo'][value='${jm.ModeOfJourneyInAir ? "Yes" : "No"}']`)
            .prop("checked", true).trigger("change");
        $("#airVoucherOffice").val(jm.ExchangeVoucherArrangedByOffice || "");
        $("#airArrangedBy").val(jm.TicketExchangeVoucherArrangedBy || "");

        $(`input[name='railYesNo'][value='${jm.ModeOfJourneyInRail ? "Yes" : "No"}']`)
            .prop("checked", true).trigger("change");
        $("#railClass").val(jm.TrainTravelType || "");
        $("#railReturnAvailable").val(jm.ReturnTicketsAvailable || "");
        $("#railReturnReason").val(jm.ReturnTicketsPurchasedReason || "");

        $("#roadModeUsed").val(jm.RoadConveyanceMode || "");
        $("#absenceFromDate").val(jm.DateOfAbsenceFromPlace || "");
        $("#notInCamp").val(jm.NotInCampOnSundaysAndHolidays || "");
        $("#restrictedHolidays").val(jm.RestrictedHolidaysAndCasualLeave || "");
        $("#boardOnly").val(jm.BoardOnly || "");
        $("#lodgingOnly").val(jm.LodgingOnly || "");
        $("#boardingLodging").val(jm.BoardingAndLodging || "");
    }

    // -------- Hotel Stays --------
    $("#hotelTableBody").empty();
    if (data.HotelStays && data.HotelStays.length > 0) {
        data.HotelStays.forEach(h => {
            $("#hotelTableBody").append(`
                <tr class="hotel-row">
                    <td></td>
                    <td>${h.StayFrom}</td>
                    <td>${h.StayTo}</td>
                    <td>${h.HotelName}</td>
                    <td>${h.DailyRate}</td>
                    <td>${h.TotalAmount}</td>
                    <td>
                        <button type="button" class="action-btn hotel-edit">Edit</button>
                        <button type="button" class="action-btn hotel-del">Delete</button>
                    </td>
                </tr>
            `);
        });
        refreshHotelNumbers();
    } else {
        $("#hotelTableBody").html(`<tr class="no-data"><td colspan="7" style="text-align:center;">No hotel records added yet.</td></tr>`);
    }

    // -------- Higher Class Journeys --------
    $("#hcTableBody").empty();
    if (data.HigherClassJourneys && data.HigherClassJourneys.length > 0) {
        data.HigherClassJourneys.forEach(hc => {
            $("#hcTableBody").append(`
                <tr class="hc-row">
                    <td></td>
                    <td>${hc.JourneyDate}</td>
                    <td>${hc.PlaceFrom}</td>
                    <td>${hc.PlaceTo}</td>
                    <td>${hc.ConveyanceMode}</td>
                    <td>${hc.EntitledClass}</td>
                    <td>${hc.ActualClass}</td>
                    <td>${hc.FareEntitled}</td>
                    <td>
                        <button type="button" class="action-btn hc-edit">Edit</button>
                        <button type="button" class="action-btn hc-del">Delete</button>
                    </td>
                </tr>
            `);
        });
        refreshHcNumbers();
    } else {
        $("#hcTableBody").html(`<tr class="no-data"><td colspan="9" style="text-align:center;">No higher class journeys.</td></tr>`);
    }

    // -------- Road Journeys Between Rail --------
    $("#rrTableBody").empty();
    if (data.RoadJourneysBetweenRailPlaces && data.RoadJourneysBetweenRailPlaces.length > 0) {
        data.RoadJourneysBetweenRailPlaces.forEach(rr => {
            $("#rrTableBody").append(`
                <tr class="rr-row">
                    <td></td>
                    <td>${rr.JourneyDate}</td>
                    <td>${rr.PlaceFrom}</td>
                    <td>${rr.PlaceTo}</td>
                    <td>${rr.FarePaid}</td>
                    <td>${rr.Remarks}</td>
                    <td>
                        <button type="button" class="action-btn rr-edit">Edit</button>
                        <button type="button" class="action-btn rr-del">Delete</button>
                    </td>
                </tr>
            `);
        });
        refreshRrNumbers();
    } else {
        $("#rrTableBody").html(`<tr class="no-data"><td colspan="7" style="text-align:center;color:#888;padding:12px;">No road journeys added yet.</td></tr>`);
    }

    // -------- Step 4 – Allowance Summary / DA / AE --------
    if (data.AllowanceSummary) {
        const as = data.AllowanceSummary;

        $("#netEntitlement").val(as.NetEntitlement);
        $("#railAirBusSteamerFare").val(as.FareAndMileage?.RailAirBusSteamerFare || "");
        $("#roadMileageKms").val(as.FareAndMileage?.RoadMileageKms || "");
        $("#roadMileageRate").val(as.FareAndMileage?.RoadMileageRatePaisePerKm || "");

        // ---- Daily Allowance Table ----
        const $daBody = $("#daTableBody");
        $daBody.empty();
        if (as.DailyAllowance && as.DailyAllowance.length > 0) {
            as.DailyAllowance.forEach((item, idx) => {
                const days = asNumber(item.Days);
                const rate = asNumber(item.RatePerDay ?? item.Rate ?? 0);
                const total = item.TotalAmount != null ? asNumber(item.TotalAmount) : (days * rate);

                $daBody.append(`
                    <tr class="da-row">
                        <td>${idx + 1}</td>
                        <td>${days}</td>
                        <td>${rate}</td>
                        <td class="da-total">${total.toFixed(2)}</td>
                        <td>
                            <button type="button" class="action-btn da-edit">Edit</button>
                            <button type="button" class="action-btn da-del">Delete</button>
                        </td>
                    </tr>
                `);
            });
        } else {
            $daBody.html(`
                <tr class="no-data">
                    <td colspan="6" style="text-align:center;color:#888;padding:12px;">
                        No Daily Allowance added yet.
                    </td>
                </tr>
            `);
        }

        // ---- Actual Expenses Table ----
        const $aeBody = $("#aeTableBody");
        $aeBody.empty();
        if (as.ActualExpenses && as.ActualExpenses.length > 0) {
            as.ActualExpenses.forEach((item, idx) => {
                const desc = item.Description || "";
                const amt = asNumber(item.Amount);

                $aeBody.append(`
                    <tr class="ae-row">
                        <td>${idx + 1}</td>
                        <td>${desc}</td>
                        <td>${amt.toFixed(2)}</td>
                        <td>
                            <button type="button" class="action-btn ae-edit">Edit</button>
                            <button type="button" class="action-btn ae-del">Delete</button>
                        </td>
                    </tr>
                `);
            });
        } else {
            $aeBody.html(`
                <tr class="no-data">
                    <td colspan="4" style="text-align:center;color:#888;padding:12px;">
                        No Actual Expenses added yet.
                    </td>
                </tr>
            `);
        }

        recalcDailyAllowanceTotal();
        recalcActualExpenseTotal();
    }

    // -------- BILL SECTION (Gross / Net / Advance / Voucher) --------
    if (data.BillSection) {
        const bs = data.BillSection;

        $("#grossAmount").val(bs.GrossAmount != null ? bs.GrossAmount : "");
        $("#advanceAmount").val(bs.AdvanceAmount != null ? bs.AdvanceAmount : "");
        $("#netAmount").val(bs.NetAmount != null ? bs.NetAmount : "");

        $("#advanceVoucherNo").val(bs.AdvanceVoucherNo || "");
        $("#advanceDate").val(bs.AdvanceDate ? bs.AdvanceDate.split("T")[0] : "");
        $("#expenditureDebitTo").val(bs.ExpenditureDebitTo || "");
    }

    // -------- Certification Date --------
    if (data.CertificationDate) {
        $("#certificationDate").val(data.CertificationDate.split("T")[0] || data.CertificationDate);
    }

    // -------- SIGNATURES (paths only) --------
    if (data.BillSection) {
        const bs = data.BillSection;

        if (bs.BillClerkSignaturePath) {
            $("#billClerkSignaturePreview")
                .attr("src", bs.BillClerkSignaturePath)
                .show();
            signatureData.billClerkSignature = bs.BillClerkSignaturePath;
        }

        if (bs.CounterSignaturePath) {
            $("#counterSignaturePreview")
                .attr("src", bs.CounterSignaturePath)
                .show();
            signatureData.counterSignature = bs.CounterSignaturePath;
        }

        if (bs.DDOSignaturePath) {
            $("#ddoSignaturePreview")
                .attr("src", bs.DDOSignaturePath)
                .show();
            signatureData.ddoSignature = bs.DDOSignaturePath;
        }

        if (bs.ControlSignaturePath) {
            $("#controlSignaturePreview")
                .attr("src", bs.ControlSignaturePath)
                .show();
            signatureData.controlSignature = bs.ControlSignaturePath;
        }
    }

    // -------- SUPPORTING DOCUMENTS --------
    if (data.UploadedFiles && data.UploadedFiles.length > 0) {
        selectedFiles.length = 0;

        const $cardsContainer = $("#fileCardsContainer");
        $cardsContainer.empty();

        data.UploadedFiles.forEach((doc, index) => {
            selectedFiles.push({
                name: doc.Name,
                size: doc.Size,
                type: doc.Type,
                url: doc.Url
            });

            const sizeKB = (doc.Size / 1024).toFixed(1);
            let ext = doc.Name.split('.').pop().toUpperCase();

            $cardsContainer.append(`
                <div class="file-card">
                    <div class="file-card-left">
                        <div class="file-icon">📎</div>
                        <div class="file-info">
                            <div class="file-name">${index + 1}. ${doc.Name}</div>
                            <div class="file-meta">${sizeKB} KB • ${ext}</div>
                        </div>
                    </div>
                    <button class="file-remove-btn" type="button" data-index="${index}">
                        Remove
                    </button>
                </div>
            `);
        });
    }

    // finally recalc bill
    recalcBillSection();
}


// Final form submission
$("#taForm").on("submit", function (e) {
    e.preventDefault();

debugger
    // 1️⃣ Employee must be fetched
    const empId = $("#employeeId").val()?.trim();
    if (!empId) {
        alert("Please enter a valid Employee ID and fetch details before submitting.");
        markInvalid($("#employeeId"));
        scrollToFirstError();
        return;
    }

    // 2️⃣ At least one journey must be added
    const journeyCount = $("#journeyTableBody tr.journey-row").length;
    if (journeyCount === 0) {
        alert("Please add at least one Journey before submitting.");
        $("#step1Error").show();
        currentStep = 1;
        showStep(1);
        return;
    }

    if (!validateCurrentStep()) return;

    if (!validateCurrentStep()) return;

    const payload = collectFormData();

    const formData = new FormData();
    formData.append("payload", JSON.stringify(payload));

    selectedFiles.forEach((file) => {
        if (file instanceof File) {
            formData.append("files", file, file.name);
        }
    });

    Object.keys(signatureFiles).forEach(key => {
        const file = signatureFiles[key];
        formData.append("files", file, key + "_" + file.name);
    });

    $.ajax({
        url: `${BASE_URL}/api/travelclaim/save`,
        type: "POST",
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            console.log("Response:", res);
            alert("Successfully saved! Claim ID: " + res.data);
            selectedFiles.length = 0;
        },
        error: function (xhr) {
            console.error(xhr.responseText);
            alert("Save failed!");
        }
    });
});


$("#newClaimBtn").on("click", function () {
    $("#taForm")[0].reset();

    $("#journeyTableBody, #hotelTableBody, #hcTableBody, #rrTableBody").empty();

    $("#journeyTableBody").html(`
        <tr class="no-data">
            <td colspan="12" style="text-align:center;color:#888;padding:12px;">
                No journeys added yet.
            </td>
        </tr>
    `);

    $("#daTableBody").html(`
        <tr class="no-data">
            <td colspan="6" style="text-align:center;color:#888;padding:12px;">
                No Daily Allowance added yet.
            </td>
        </tr>
    `);

    $("#aeTableBody").html(`
        <tr class="no-data">
            <td colspan="4" style="text-align:center;color:#888;padding:12px;">
                No Actual Expenses added yet.
            </td>
        </tr>
    `);

    $("#totalDailyAllowance").text("₹ 0.00");
    $("#totalActualExpenses").text("₹ 0.00");
    $("#grossAmount").val("");
    $("#advanceAmount").val("");
    $("#netAmount").val("");

    selectedFiles.length = 0;
    signatureFiles.billClerkSignature = null;
    signatureFiles.counterSignature = null;
    signatureFiles.ddoSignature = null;
    signatureFiles.controlSignature = null;

    $(".signature-preview").hide();
    $(".upload-box p").text("Drag & Drop or Click to Upload");

    $("#claimStatusLabel")
        .text("New Claim - Fill details")
        .removeClass("edit-mode")
        .addClass("new-mode")
        .show();

    $("#newClaimBtn").hide();

    $("#employeeId").prop("disabled", false);
    $("#fetchEmployeeBtn").prop("disabled", false);

    currentStep = 1;
    showStep(1);

    alert("Form cleared. Start New Claim!");
});


// ----------------- DOCUMENT READY -----------------
$(document).ready(function () {

    $("#claimStatusLabel")
        .text("New Claim - Fill details")
        .addClass("new-mode")
        .show();

    $("#newClaimBtn").hide();

    $("#employeeId").prop("disabled", false);
    $("#fetchEmployeeBtn").prop("disabled", false);

    // Fetch Employee + Claims
    $("#fetchEmployeeBtn").on("click", function () {
        const empId = $("#employeeId").val().trim();
        if (!empId) {
            markInvalid($("#employeeId"));
            scrollToFirstError();
            return;
        }

        markValid($("#employeeId"));

        $.ajax({
            url: `${BASE_URL}/api/employee/${empId}`,
            type: "GET",
            success: function (emp) {
                if (!emp) {
                    alert("Employee not found!");
                    return;
                }

                $("#empName").text(emp.Name);
                $("#empDesignation").text(emp.Department);
                $("#empPay").text(emp.PayAmount);
                $("#empHQ").text(emp.HeadQuarters);
                $("#employeeDetailsDisplay").show();

                fetchEmployeeClaims(empId);
            },
            error: function () {
                alert("Failed to fetch employee details.");
            }
        });
    });

    // Edit Claim Load API
    $(document).on("click", ".edit-claim", function () {

    const claimId = $(this).data("id");

    $.ajax({
        url: `${BASE_URL}/api/travelclaim/${claimId}`,
        type: "GET",
        success: function (data) {

            console.log("Loaded Claim:", data);

            // Store claim ID
            $("#claimIdHidden").val(data.ClaimId);

            // Auto fill UI
            fillFormData(data);

            // Switch UI from view → edit
            currentStep = 1;
            showStep(1);

            // Hide Step-1 Error Banner when editing existing claim
            $("#step1Error").hide();

            // Button visibility
            $("#saveClaimBtn").hide();
            $("#updateClaimBtn").show();
        },
        error: function () {
            alert("Failed to load claim for edit.");
        }
    });
});


    // When Advance Amount changes → Recalculate Bill Section
    $("#advanceAmount").on("input", recalcBillSection);

    showStep(currentStep);
    recalcTotals();
});
