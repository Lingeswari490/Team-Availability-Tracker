
const memberList = document.getElementById("member-list");
const availableCount = document.getElementById("available-count");
const errorMessage = document.getElementById("error-message");

async function loadMembers() {
    try {
        const response = await fetch("/members");

        if (!response.ok) {
            throw new Error("Unable to load team members.");
        }

        const members = await response.json();
        displayMembers(members);

    } catch (error) {
        errorMessage.textContent = error.message;
    }
}

function displayMembers(members) {
    memberList.innerHTML = "";

    const count = members.filter(
        member => member.available === 1
    ).length;

    availableCount.textContent = count;

    members.forEach(member => {
        const card = document.createElement("div");

        card.className = member.available
            ? "member-card available"
            : "member-card";

        card.innerHTML = `
            <h3>${member.name}</h3>
            <p>${member.role}</p>
            <p class="status">
                ${member.available ? "Available" : "Unavailable"}
            </p>
            <div class="toggle-row">
                <label for="toggle-${member.id}">Availability</label>
                <input
                    type="checkbox"
                    id="toggle-${member.id}"
                    ${member.available ? "checked" : ""}
                >
            </div>
        `;

        const toggle = card.querySelector("input");

        toggle.addEventListener("change", () => {
            updateAvailability(member, toggle, card);
        });

        memberList.appendChild(card);
    });
}

async function updateAvailability(member, toggle, card) {
    const newStatus = toggle.checked;

    toggle.disabled = true;
    errorMessage.textContent = "";

    try {
        const response = await fetch(`/members/${member.id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                available: newStatus
            })
        });

        if (!response.ok) {
            throw new Error("Could not update availability. Please try again.");
        }

        const updatedMember = await response.json();

        member.available = updatedMember.available;

        card.className = member.available
            ? "member-card available"
            : "member-card";

        card.querySelector(".status").textContent =
            member.available ? "Available" : "Unavailable";

        availableCount.textContent =
            document.querySelectorAll(".member-card.available").length;

    } catch (error) {
        toggle.checked = member.available === 1;

        errorMessage.textContent =
            "Error: Could not update availability. Please try again.";

    } finally {
        toggle.disabled = false;
    }
}

loadMembers();
