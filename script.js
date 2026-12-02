const DATA_URL = "./data/content.json";

const fileList = document.getElementById("fileList");
const textList = document.getElementById("textList");

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

let portalData = {
    files: [],
    texts: []
};

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

function getFileIcon(type) {
    const icons = {
        PDF: "📕",
        ZIP: "📦",
        RAR: "🗜️",
        PNG: "🖼️",
        JPG: "🖼️",
        JPEG: "🖼️",
        MP3: "🎵",
        MP4: "🎬",
        TXT: "📝",
        DOC: "📘",
        DOCX: "📘",
        EXE: "⚙️",
        APK: "📱"
    };

    return icons[String(type || "").toUpperCase()] || "📁";
}

function createDownloadLink(file) {
    const link = createElement(
        "a",
        "action-button",
        "⬇ DOWNLOAD FILE"
    );

    link.href = file.path;
    link.download = "";

    return link;
}

function renderFiles() {
    const query = searchInput.value.toLowerCase();
    const selectedCategory = categoryFilter.value;

    const filtered = portalData.files.filter(file => {
        const matchesSearch = [
            file.name,
            file.description,
            file.category,
            file.type
        ].some(value =>
            String(value || "").toLowerCase().includes(query)
        );

        const matchesCategory =
            selectedCategory === "all" ||
            file.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    fileList.replaceChildren();

    document.getElementById("visibleCount").textContent =
        `${filtered.length} FILES`;

    if (filtered.length === 0) {
        fileList.append(
            createElement("div", "empty", "No files found.")
        );
        return;
    }

    filtered.forEach(file => {
        const card = createElement("article", "file-card");

        card.append(
            createElement(
                "div",
                "file-icon",
                getFileIcon(file.type)
            )
        );

        card.append(
            createElement("h3", "", file.name)
        );

        card.append(
            createElement("p", "", file.description || "")
        );

        const meta = createElement("div", "file-meta");

        meta.append(
            createElement(
                "span",
                "category",
                file.category || "Other"
            )
        );

        meta.append(
            createElement(
                "span",
                "",
                file.size || file.type || ""
            )
        );

        card.append(meta);

        card.append(createDownloadLink(file));

        fileList.append(card);
    });
}

function renderTexts() {
    textList.replaceChildren();

    if (portalData.texts.length === 0) {
        textList.append(
            createElement("div", "empty", "No text available.")
        );
        return;
    }

    portalData.texts.forEach((item, index) => {
        const card = createElement("article", "text-card");

        card.append(
            createElement("h3", "", item.title)
        );

        card.append(
            createElement("p", "", item.description || "")
        );

        const content = createElement("p", "");

        content.style.marginTop = "15px";
        content.style.whiteSpace = "pre-wrap";
        content.textContent = item.content || "";

        card.append(content);

        const category = createElement(
            "div",
            "file-meta"
        );

        category.append(
            createElement(
                "span",
                "category",
                item.category || "General"
            )
        );

        card.append(category);

        const copyButton = createElement(
            "button",
            "action-button copy-button",
            "📋 COPY TEXT"
        );

        copyButton.type = "button";

        copyButton.addEventListener("click", async() => {
            try {
                await navigator.clipboard.writeText(
                    item.content || ""
                );

                copyButton.textContent = "✓ COPIED!";

                setTimeout(() => {
                    copyButton.textContent = "📋 COPY TEXT";
                }, 1500);

            } catch (error) {
                copyButton.textContent = "COPY FAILED";
            }
        });

        card.append(copyButton);

        textList.append(card);
    });
}

function renderCategories() {
    const categories = [
        ...new Set(
            portalData.files
            .map(file => file.category)
            .filter(Boolean)
        )
    ];

    categoryFilter.replaceChildren();

    const allOption = createElement(
        "option",
        "",
        "All Categories"
    );

    allOption.value = "all";
    categoryFilter.append(allOption);

    categories.forEach(category => {
        const option = createElement(
            "option",
            "",
            category
        );

        option.value = category;
        categoryFilter.append(option);
    });
}

async function loadPortal() {
    try {
        const response = await fetch(DATA_URL + "?v=" + Date.now());

        if (!response.ok) {
            throw new Error("Unable to load content.json");
        }

        const data = await response.json();

        portalData = {
            files: Array.isArray(data.files) ? data.files : [],
            texts: Array.isArray(data.texts) ? data.texts : []
        };

        document.getElementById("siteTitle").textContent =
            data.title || "Download Portal";

        document.getElementById("siteDescription").textContent =
            data.description || "";

        document.getElementById("announcement").textContent =
            data.announcement || "";

        document.getElementById("footerText").textContent =
            data.footer || "";

        document.getElementById("fileCount").textContent =
            portalData.files.length;

        document.getElementById("textCount").textContent =
            portalData.texts.length;

        renderCategories();
        renderFiles();
        renderTexts();

    } catch (error) {
        console.error(error);

        fileList.replaceChildren(
            createElement(
                "div",
                "empty",
                "Unable to load portal data. Please try again later."
            )
        );

        textList.replaceChildren();
    }
}

searchInput.addEventListener("input", renderFiles);

categoryFilter.addEventListener("change", renderFiles);

loadPortal();