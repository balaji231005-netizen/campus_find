
// ===================================
// 1. SHOW MESSAGE
// ===================================

function showMessage(type) {
    alert("You clicked Report " + type + " Item!");
}


// ===================================
// 2. GET REPORTS FROM LOCAL STORAGE
// ===================================

function getReports() {
    try {
        const reports = JSON.parse(localStorage.getItem("campusItems"));
        return Array.isArray(reports) ? reports : [];
    } catch (error) {
        console.error("Error reading reports:", error);
        return [];
    }
}


// ===================================
// 3. SAVE REPORTS TO LOCAL STORAGE
// ===================================

function saveReports(reports) {
    localStorage.setItem("campusItems", JSON.stringify(reports));
}


// ===================================
// 4. ESCAPE HTML CONTENT
// ===================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[character];
    });
}


// ===================================
// 5. UPDATE FILTER OPTIONS
// ===================================

function updateFilterOptions(reports) {

    const categoryFilter = document.getElementById("categoryFilter");
    const locationFilter = document.getElementById("locationFilter");
    const statusFilter = document.getElementById("statusFilter");

    if (categoryFilter) {
        const selectedCategory = categoryFilter.value;
        const categories = [...new Set(
            reports.map(item => item.category).filter(Boolean)
        )];

        categoryFilter.innerHTML = '<option value="">All Categories</option>';

        categories.forEach(category => {
            const option = document.createElement("option");
            option.value = category;
            option.textContent = category;
            categoryFilter.appendChild(option);
        });

        categoryFilter.value = categories.includes(selectedCategory)
            ? selectedCategory : "";
    }

    if (locationFilter) {
        const selectedLocation = locationFilter.value;
        const locations = [...new Set(
            reports.map(item => item.location).filter(Boolean)
        )];

        locationFilter.innerHTML = '<option value="">All Locations</option>';

        locations.forEach(location => {
            const option = document.createElement("option");
            option.value = location;
            option.textContent = location;
            locationFilter.appendChild(option);
        });

        locationFilter.value = locations.includes(selectedLocation)
            ? selectedLocation : "";
    }

    // Add Returned status automatically
    if (statusFilter) {
        const hasReturned = Array.from(statusFilter.options)
            .some(option => option.value === "Returned");

        if (!hasReturned) {
            const option = document.createElement("option");
            option.value = "Returned";
            option.textContent = "Returned";
            statusFilter.appendChild(option);
        }
    }
}


// ===================================
// 6. SEARCH ITEMS
// ===================================

function searchItems() {
    const searchInput = document.getElementById("searchInput");
    const searchText = searchInput ? searchInput.value.trim() : "";

    displayItems(searchText);
}


// ===================================
// 7. CLEAR SEARCH AND FILTERS
// ===================================

function clearSearch() {

    const searchInput = document.getElementById("searchInput");
    const categoryFilter = document.getElementById("categoryFilter");
    const statusFilter = document.getElementById("statusFilter");
    const locationFilter = document.getElementById("locationFilter");

    if (searchInput) searchInput.value = "";
    if (categoryFilter) categoryFilter.value = "";
    if (statusFilter) statusFilter.value = "";
    if (locationFilter) locationFilter.value = "";

    displayItems();
}


// ===================================
// 8. DISPLAY ITEMS
// ===================================

function displayItems(searchText = "") {

    const itemContainer = document.getElementById("itemContainer");

    if (!itemContainer) return;

    const reports = getReports();

    updateFilterOptions(reports);

    const categoryFilter = document.getElementById("categoryFilter");
    const statusFilter = document.getElementById("statusFilter");
    const locationFilter = document.getElementById("locationFilter");

    const selectedCategory = categoryFilter ? categoryFilter.value : "";
    const selectedStatus = statusFilter ? statusFilter.value : "";
    const selectedLocation = locationFilter ? locationFilter.value : "";

    const filteredItems = reports
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => {

            const searchMatch =
                !searchText ||
                (item.itemName || "").toLowerCase().includes(searchText.toLowerCase()) ||
                (item.category || "").toLowerCase().includes(searchText.toLowerCase()) ||
                (item.location || "").toLowerCase().includes(searchText.toLowerCase()) ||
                (item.status || "").toLowerCase().includes(searchText.toLowerCase());

            const categoryMatch =
                !selectedCategory || item.category === selectedCategory;

            const statusMatch =
                !selectedStatus || (item.status || "") === selectedStatus;

            const locationMatch =
                !selectedLocation || item.location === selectedLocation;

            return searchMatch && categoryMatch && statusMatch && locationMatch;
        });

    itemContainer.innerHTML = "";

    if (filteredItems.length === 0) {
        itemContainer.innerHTML = "<p>No items found.</p>";
        return;
    }

    filteredItems.forEach(({ item, index }) => {

        const card = document.createElement("div");
        card.className = "item-card";

        const status = item.status || "Lost";

        const imageHTML = item.image
            ? `<img src="${escapeHTML(item.image)}" alt="Item image" style="width:150px; height:130px; object-fit:cover;">`
            : "";

        const returnedButton = status !== "Returned"
            ? `<button type="button" onclick="markAsReturned(${index})">Mark as Returned</button>`
            : `<p><strong>Item Returned Successfully</strong></p>`;

        card.innerHTML = `
            ${imageHTML}

            <h3>${escapeHTML(item.itemName)}</h3>

            <p><strong>Category:</strong> ${escapeHTML(item.category)}</p>

            <p><strong>Location:</strong> ${escapeHTML(item.location)}</p>

            <p><strong>Status:</strong> ${escapeHTML(status)}</p>

            <button type="button" onclick="viewDetails(${index})">
                View Details
            </button>

            <button type="button" onclick="editItem(${index})">
                Edit
            </button>

            <button type="button" onclick="deleteItem(${index})">
                Delete
            </button>

            ${returnedButton}
        `;

        itemContainer.appendChild(card);
    });
}


// ===================================
// 9. VIEW ITEM DETAILS
// ===================================

function viewDetails(index) {

    const reports = getReports();
    const item = reports[index];

    if (!item) return;

    alert(
        "ITEM DETAILS\n\n" +
        "Name: " + (item.itemName || "") + "\n" +
        "Category: " + (item.category || "") + "\n" +
        "Location: " + (item.location || "") + "\n" +
        "Status: " + (item.status || "") + "\n" +
        "Description: " + (item.description || "") + "\n" +
        "Date: " + (item.date || "") + "\n" +
        "Email: " + (item.email || "")
    );
}


// ===================================
// 10. MARK ITEM AS RETURNED
// ===================================

function markAsReturned(index) {

    const reports = getReports();

    if (!reports[index]) return;

    const confirmReturn = confirm(
        "Are you sure this item has been returned to its owner?"
    );

    if (!confirmReturn) return;

    reports[index].status = "Returned";

    saveReports(reports);

    alert("Item status updated to Returned!");

    displayItems();
}


// ===================================
// 11. EDIT ITEM
// ===================================

function editItem(index) {

    const reports = getReports();
    const item = reports[index];

    if (!item) return;

    // Remove an existing edit window
    const oldModal = document.getElementById("editModal");
    if (oldModal) oldModal.remove();

    const modal = document.createElement("div");
    modal.id = "editModal";

    modal.style.cssText = `
        position:fixed;
        top:0;
        left:0;
        width:100%;
        height:100%;
        background:rgba(0,0,0,0.6);
        display:flex;
        justify-content:center;
        align-items:center;
        z-index:9999;
        overflow:auto;
        padding:20px;
        box-sizing:border-box;
    `;

    modal.innerHTML = `
        <div style="
            background:white;
            padding:25px;
            width:100%;
            max-width:450px;
            border-radius:10px;
            max-height:90vh;
            overflow:auto;
        ">

            <h2>Edit Item</h2>

            <label>Item Name</label>
            <input id="editItemName" type="text"
                value="${escapeHTML(item.itemName)}"
                style="width:100%; padding:8px; margin-bottom:12px;">

            <label>Category</label>
            <input id="editCategory" type="text"
                value="${escapeHTML(item.category)}"
                style="width:100%; padding:8px; margin-bottom:12px;">

            <label>Description</label>
            <textarea id="editDescription"
                style="width:100%; padding:8px; margin-bottom:12px;">${escapeHTML(item.description)}</textarea>

            <label>Location</label>
            <input id="editLocation" type="text"
                value="${escapeHTML(item.location)}"
                style="width:100%; padding:8px; margin-bottom:12px;">

            <label>Date</label>
            <input id="editDate" type="date"
                value="${escapeHTML(item.date)}"
                style="width:100%; padding:8px; margin-bottom:12px;">

            <label>Contact Email</label>
            <input id="editEmail" type="email"
                value="${escapeHTML(item.email)}"
                style="width:100%; padding:8px; margin-bottom:12px;">

            <label>Change Image (optional)</label>
            <input id="editImage" type="file" accept="image/*">

            <p id="editMessage"></p>

            <button type="button" id="saveEditButton">
                Save Changes
            </button>

            <button type="button" id="cancelEditButton">
                Cancel
            </button>

        </div>
    `;

    document.body.appendChild(modal);

    document.getElementById("cancelEditButton").onclick = function () {
        modal.remove();
    };

    document.getElementById("saveEditButton").onclick = function () {

        const newName = document.getElementById("editItemName").value.trim();
        const newCategory = document.getElementById("editCategory").value.trim();
        const newDescription = document.getElementById("editDescription").value.trim();
        const newLocation = document.getElementById("editLocation").value.trim();
        const newDate = document.getElementById("editDate").value;
        const newEmail = document.getElementById("editEmail").value.trim();
        const imageFile = document.getElementById("editImage").files[0];

        if (!newName || !newCategory || !newLocation) {
            alert("Please fill in the required fields.");
            return;
        }

        function saveUpdatedItem(newImage) {

            const updatedReports = getReports();

            if (!updatedReports[index]) return;

            updatedReports[index].itemName = newName;
            updatedReports[index].category = newCategory;
            updatedReports[index].description = newDescription;
            updatedReports[index].location = newLocation;
            updatedReports[index].date = newDate;
            updatedReports[index].email = newEmail;

            if (newImage) {
                updatedReports[index].image = newImage;
            }

            saveReports(updatedReports);

            modal.remove();

            alert("Item updated successfully!");

            displayItems();
        }

        if (imageFile) {

            if (!imageFile.type.startsWith("image/")) {
                alert("Please select a valid image.");
                return;
            }

            if (imageFile.size > 1024 * 1024) {
                alert("Image size must be less than 1 MB.");
                return;
            }

            const reader = new FileReader();

            reader.onload = function (event) {
                saveUpdatedItem(event.target.result);
            };

            reader.readAsDataURL(imageFile);

        } else {
            saveUpdatedItem(null);
        }
    };
}


// ===================================
// 12. DELETE ITEM
// ===================================

function deleteItem(index) {

    const reports = getReports();

    if (!reports[index]) return;

    const confirmDelete = confirm(
        "Are you sure you want to delete this item?"
    );

    if (confirmDelete) {

        reports.splice(index, 1);

        saveReports(reports);

        alert("Item deleted successfully!");

        displayItems();
    }
}


// ===================================
// 13. LOST ITEM FORM SUBMISSION
// ===================================

const lostForm = document.getElementById("lostForm");

if (lostForm) {

    lostForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const itemName = document.getElementById("itemName").value.trim();
        const category = document.getElementById("category").value;
        const location = document.getElementById("location").value;

        const descriptionElement = document.getElementById("description");
        const dateElement = document.getElementById("lostDate");
        const emailElement = document.getElementById("contactEmail");
        const imageElement = document.getElementById("itemImage");

        const description = descriptionElement ? descriptionElement.value.trim() : "";
        const date = dateElement ? dateElement.value : "";
        const email = emailElement ? emailElement.value.trim() : "";

        const imageFile = imageElement && imageElement.files
            ? imageElement.files[0]
            : null;

        if (!itemName || !category || !location) {
            alert("Please fill in the required fields.");
            return;
        }

        function saveLostReport(imageData) {

            const reports = getReports();

            const newItem = {
                itemName: itemName,
                category: category,
                description: description,
                location: location,
                date: date,
                email: email,
                image: imageData || "",
                status: "Lost"
            };

            reports.push(newItem);

            saveReports(reports);

            alert("Lost item reported successfully!");

            lostForm.reset();
        }

        if (imageFile) {

            if (!imageFile.type.startsWith("image/")) {
                alert("Please select a valid image.");
                return;
            }

            if (imageFile.size > 1024 * 1024) {
                alert("Image size must be less than 1 MB.");
                return;
            }

            const reader = new FileReader();

            reader.onload = function (event) {
                saveLostReport(event.target.result);
            };

            reader.readAsDataURL(imageFile);

        } else {
            saveLostReport("");
        }

    });
}


// ===================================
// 14. FOUND ITEM FORM SUBMISSION
// ===================================

const foundForm = document.getElementById("foundForm");

if (foundForm) {

    foundForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const itemName = document.getElementById("foundItemName").value.trim();
        const category = document.getElementById("foundCategory").value;
        const description = document.getElementById("foundDescription").value.trim();
        const location = document.getElementById("foundLocation").value;
        const date = document.getElementById("foundDate").value;
        const email = document.getElementById("foundEmail").value.trim();

        const imageInput = document.getElementById("foundImage");
        const imageFile = imageInput.files[0];

        function saveFoundReport(imageData) {

            const reports = getReports();

            const newItem = {
                itemName: itemName,
                category: category,
                description: description,
                location: location,
                date: date,
                email: email,
                image: imageData || "",
                status: "Found"
            };

            reports.push(newItem);

            saveReports(reports);

            const message = document.getElementById("foundMessage");

            if (message) {
                message.textContent = "Found item reported successfully!";
            } else {
                alert("Found item reported successfully!");
            }

            foundForm.reset();
        }

        if (imageFile) {

            if (!imageFile.type.startsWith("image/")) {
                alert("Please select a valid image.");
                return;
            }

            if (imageFile.size > 1024 * 1024) {
                alert("Image size must be less than 1 MB.");
                return;
            }

            const reader = new FileReader();

            reader.onload = function (event) {
                saveFoundReport(event.target.result);
            };

            reader.readAsDataURL(imageFile);

        } else {
            saveFoundReport("");
        }

    });
}


// ===================================
// 15. DISPLAY ITEMS WHEN PAGE LOADS
// ===================================

displayItems();
