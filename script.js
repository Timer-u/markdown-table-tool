document.addEventListener("DOMContentLoaded", () => {
  // --- Global State & Elements ---

  let tableData = [
    ["Header 1", "Header 2", "Header 3"],

    ["Cell 1", "Cell 2", "Cell 3"],

    ["Cell 4", "Cell 5", "Cell 6"],
  ];

  let alignments = ["left", "center", "right"];

  let converterData = {
    workbook: null,

    currentSheetData: [],

    alignments: [],
  };

  // DOM Elements

  const tableEditorContainer = document.getElementById(
    "table-editor-container",
  );

  const markdownOutput = document.getElementById("markdown-output");

  const alignmentToggles = document.getElementById("alignment-toggles");

  const converterAlignmentToggles = document.getElementById(
    "converter-alignment-toggles",
  );

  // --- Tab Functionality ---

  window.openTab = (evt, tabName) => {
    const tabcontent = document.getElementsByClassName("tab-content");

    for (let i = 0; i < tabcontent.length; i++) {
      tabcontent[i].style.display = "none";
    }

    const tablinks = document.getElementsByClassName("tab-link");

    for (let i = 0; i < tablinks.length; i++) {
      tablinks[i].className = tablinks[i].className.replace(" active", "");
    }

    document.getElementById(tabName).style.display = "flex";

    evt.currentTarget.className += " active";
  };

  // --- Utility Functions ---

  const copyToClipboard = (text, button) => {
    navigator.clipboard

      .writeText(text)

      .then(() => {
        const originalText = button.innerHTML;

        button.innerHTML = `<span class="material-symbols-outlined">check</span> Copied!`;

        setTimeout(() => {
          button.innerHTML = originalText;
        }, 2000);
      })

      .catch((err) => {
        console.error("Failed to copy: ", err);

        alert("复制失败!");
      });
  };

  const downloadFile = (filename, content) => {
    const element = document.createElement("a");

    element.setAttribute(
      "href",

      "data:text/plain;charset=utf-8," + encodeURIComponent(content),
    );

    element.setAttribute("download", filename);

    element.style.display = "none";

    document.body.appendChild(element);

    element.click();

    document.body.removeChild(element);
  };

  // --- Markdown Generation ---

  const generateMarkdown = (data, align) => {
    if (!data || data.length === 0) return "";

    const getAlignmentSyntax = (a) => {
      switch (a) {
        case "left":
          return ":--";

        case "center":
          return ":--:";

        case "right":
          return "--:";

        default:
          return "---";
      }
    };

    const padCell = (content, length) => content.padEnd(length, " ");

    const colWidths = data[0].map((_, colIndex) => {
      return Math.max(...data.map((row) => (row[colIndex] || "").length), 3);
    });

    let markdown = "";

    // Header

    markdown +=
      "| " +
      data[0].map((cell, i) => padCell(cell || "", colWidths[i])).join(" | ") +
      " |\n";

    // Separator

    markdown +=
      "| " +
      align

        .map((a, i) => getAlignmentSyntax(a).padEnd(colWidths[i], "-"))

        .join(" | ") +
      " |\n";

    // Body

    for (let i = 1; i < data.length; i++) {
      markdown +=
        "| " +
        data[i]

          .map((cell, j) => padCell(cell || "", colWidths[j]))

          .join(" | ") +
        " |\n";
    }

    return markdown;
  };

  // --- Table Creator Functionality ---

  const renderTableEditor = () => {
    const table = document.createElement("table");

    const thead = document.createElement("thead");

    const tbody = document.createElement("tbody");

    if (tableData.length > 0) {
      const headerRow = document.createElement("tr");

      tableData[0].forEach((cell, colIndex) => {
        const th = document.createElement("th");

        const input = document.createElement("input");

        input.type = "text";

        input.value = cell;

        input.dataset.row = 0;

        input.dataset.col = colIndex;

        th.appendChild(input);

        headerRow.appendChild(th);
      });

      thead.appendChild(headerRow);
    }

    for (let i = 1; i < tableData.length; i++) {
      const row = document.createElement("tr");

      tableData[i].forEach((cell, colIndex) => {
        const td = document.createElement("td");

        const input = document.createElement("input");

        input.type = "text";

        input.value = cell;

        input.dataset.row = i;

        input.dataset.col = colIndex;

        td.appendChild(input);

        row.appendChild(td);
      });

      tbody.appendChild(row);
    }

    table.appendChild(thead);

    table.appendChild(tbody);

    tableEditorContainer.innerHTML = "";

    tableEditorContainer.appendChild(table);
  };

  const renderAlignmentToggles = (container, alignArray, onUpdate) => {
    container.innerHTML = "";

    const numCols = alignArray.length;

    for (let i = 0; i < numCols; i++) {
      const group = document.createElement("div");

      group.className = "alignment-toggle-group";

      group.innerHTML = `

                <button class="alignment-btn ${alignArray[i] === "left" ? "active" : ""}" data-align="left" data-col="${i}"><span class="material-symbols-outlined">format_align_left</span></button>

                <button class="alignment-btn ${alignArray[i] === "center" ? "active" : ""}" data-align="center" data-col="${i}"><span class="material-symbols-outlined">format_align_center</span></button>

                <button class="alignment-btn ${alignArray[i] === "right" ? "active" : ""}" data-align="right" data-col="${i}"><span class="material-symbols-outlined">format_align_right</span></button>

            `;

      container.appendChild(group);
    }

    container.addEventListener("click", (e) => {
      const btn = e.target.closest(".alignment-btn");

      if (btn) {
        const col = parseInt(btn.dataset.col);

        const align = btn.dataset.align;

        alignArray[col] = align;

        onUpdate();
      }
    });
  };

  const updateCreatorView = () => {
    renderTableEditor();

    renderAlignmentToggles(alignmentToggles, alignments, updateCreatorView);

    markdownOutput.value = generateMarkdown(tableData, alignments);
  };

  // Event Listeners for Creator

  document.getElementById("add-row").addEventListener("click", () => {
    const numCols = tableData[0]?.length || 1;

    tableData.push(new Array(numCols).fill(""));

    updateCreatorView();
  });

  document.getElementById("remove-row").addEventListener("click", () => {
    if (tableData.length > 1) {
      tableData.pop();

      updateCreatorView();
    }
  });

  document.getElementById("add-col").addEventListener("click", () => {
    tableData.forEach((row) => row.push(""));

    alignments.push("left");

    updateCreatorView();
  });

  document.getElementById("remove-col").addEventListener("click", () => {
    if (tableData[0]?.length > 1) {
      tableData.forEach((row) => row.pop());

      alignments.pop();

      updateCreatorView();
    }
  });

  tableEditorContainer.addEventListener("input", (e) => {
    const { row, col } = e.target.dataset;

    tableData[row][col] = e.target.value;

    markdownOutput.value = generateMarkdown(tableData, alignments);
  });

  document.getElementById("copy-markdown").addEventListener("click", (e) => {
    copyToClipboard(markdownOutput.value, e.currentTarget);
  });

  document.getElementById("download-markdown").addEventListener("click", () => {
    downloadFile("table.md", markdownOutput.value);
  });

  // --- Excel Converter Functionality ---

  const dropZone = document.getElementById("drop-zone");

  const fileInput = document.getElementById("file-input");

  const uploadStatus = document.getElementById("upload-status");

  const converterControls = document.getElementById("converter-controls");

  const converterPreviewPanel = document.getElementById(
    "converter-preview-panel",
  );

  const sheetSelector = document.getElementById("sheet-selector");

  const converterOutput = document.getElementById("converter-output");

  const handleFile = (file) => {
    if (!file || !/\.(xlsx|xls)$/i.test(file.name)) {
      uploadStatus.textContent = "错误：请上传 .xlsx 或 .xls 文件。";

      uploadStatus.style.color = "var(--md-sys-color-error)";

      return;
    }

    uploadStatus.textContent = `正在解析文件: ${file.name}...`;

    uploadStatus.style.color = "inherit";

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);

        converterData.workbook = XLSX.read(data, {
          type: "array",
        });

        sheetSelector.innerHTML = "";

        converterData.workbook.SheetNames.forEach((name) => {
          const option = document.createElement("option");

          option.value = name;

          option.textContent = name;

          sheetSelector.appendChild(option);
        });

        converterControls.style.display = "flex";

        converterPreviewPanel.style.display = "block";

        uploadStatus.textContent = `成功加载: ${file.name}`;

        processSheet();
      } catch (error) {
        console.error(error);

        uploadStatus.textContent = "文件解析失败，请确保文件格式正确。";

        uploadStatus.style.color = "var(--md-sys-color-error)";
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const processSheet = () => {
    if (!converterData.workbook) return;

    const sheetName = sheetSelector.value;

    const worksheet = converterData.workbook.Sheets[sheetName];

    converterData.currentSheetData = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
    });

    if (converterData.currentSheetData.length > 0) {
      const numCols = converterData.currentSheetData[0].length;

      converterData.alignments = new Array(numCols).fill("left");
    }

    updateConverterView();
  };

  const updateConverterView = () => {
    renderAlignmentToggles(
      converterAlignmentToggles,

      converterData.alignments,

      updateConverterView,
    );

    converterOutput.value = generateMarkdown(
      converterData.currentSheetData,

      converterData.alignments,
    );
  };

  // Event Listeners for Converter

  dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();

    dropZone.classList.add("dragover");
  });

  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("dragover");
  });

  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();

    dropZone.classList.remove("dragover");

    if (e.dataTransfer.files.length) {
      handleFile(e.dataTransfer.files[0]);
    }
  });

  dropZone.addEventListener("click", () => fileInput.click());

  fileInput.addEventListener("change", (e) => {
    if (e.target.files.length) {
      handleFile(e.target.files[0]);
    }
  });

  sheetSelector.addEventListener("change", processSheet);

  document

    .getElementById("copy-converted-markdown")

    .addEventListener("click", (e) => {
      copyToClipboard(converterOutput.value, e.currentTarget);
    });

  document

    .getElementById("download-converted-markdown")

    .addEventListener("click", () => {
      const fileName = sheetSelector.value.replace(/ /g, "_") + ".md";

      downloadFile(fileName, converterOutput.value);
    });

  // --- Initial Load ---

  updateCreatorView();
});
