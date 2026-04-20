const STORAGE_KEY = "codesense-theme";
const editorInitialValue = `def is_balanced(text: str) -> bool:
		stack = []
		pairs = {")": "(",
				"]": "[",
				"}": "{",
		}

		for char in text:
				if char in "([{":
						stack.append(char)
				elif char in pairs:
						if not stack or stack.pop() != pairs[char]:
								return False

		return not stack


if __name__ == "__main__":
		print(is_balanced("{[()()]}"))`;

const body = document.body;
const themeToggle = document.getElementById("themeToggle");
const themeLabel = themeToggle.querySelector(".theme-toggle__label");
const themeIcon = themeToggle.querySelector(".theme-toggle__icon");
const submitButton = document.getElementById("submitCode");
const editorNode = document.getElementById("editor");

function getStoredTheme() {
	const storedTheme = window.localStorage.getItem(STORAGE_KEY);

	if (storedTheme === "dark" || storedTheme === "light") {
		return storedTheme;
	}

	return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme) {
	body.dataset.theme = theme;
	window.localStorage.setItem(STORAGE_KEY, theme);
	themeLabel.textContent = theme === "dark" ? "Light mode" : "Dark mode";
	themeIcon.textContent = theme === "dark" ? "☀" : "◐";

	if (window.monaco?.editor) {
		window.monaco.editor.setTheme(theme === "dark" ? "codesense-dark" : "codesense-light");
	}
}

applyTheme(getStoredTheme());

themeToggle.addEventListener("click", () => {
	const nextTheme = body.dataset.theme === "dark" ? "light" : "dark";
	applyTheme(nextTheme);
});

submitButton.addEventListener("click", () => {
	if (window.codeEditor) {
		console.log(window.codeEditor.getValue());
	}
});

window.require.config({
	paths: {
		vs: "https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs",
	},
});

window.require(["vs/editor/editor.main"], () => {
	const isDark = body.dataset.theme === "dark";

	window.monaco.editor.defineTheme("codesense-light", {
		base: "vs",
		inherit: true,
		rules: [],
		colors: {
			"editor.background": "#fbf7f2",
			"editor.foreground": "#17212b",
			"editorLineNumber.foreground": "#93a0ac",
			"editorLineNumber.activeForeground": "#4f6b84",
			"editorCursor.foreground": "#4f6b84",
			"editor.selectionBackground": "#c5d5e2",
			"editor.inactiveSelectionBackground": "#dee6ed",
			"editor.lineHighlightBackground": "#f2ebe5",
			"editorWidget.background": "#fffdfb",
		},
	});

	window.monaco.editor.defineTheme("codesense-dark", {
		base: "vs-dark",
		inherit: true,
		rules: [],
		colors: {
			"editor.background": "#0f141b",
			"editor.foreground": "#edf2f7",
			"editorLineNumber.foreground": "#647286",
			"editorLineNumber.activeForeground": "#c1d3e3",
			"editorCursor.foreground": "#c1d3e3",
			"editor.selectionBackground": "#355066",
			"editor.inactiveSelectionBackground": "#24364a",
			"editor.lineHighlightBackground": "#151b23",
			"editorWidget.background": "#111821",
		},
	});

	window.codeEditor = window.monaco.editor.create(editorNode, {
		value: editorInitialValue,
		language: "python",
		theme: isDark ? "codesense-dark" : "codesense-light",
		automaticLayout: true,
		minimap: {
			enabled: false,
		},
		smoothScrolling: true,
		fontSize: 14,
		fontFamily: '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace',
		lineHeight: 22,
		padding: {
			top: 16,
			bottom: 16,
		},
		scrollBeyondLastLine: false,
		renderLineHighlight: "all",
		roundedSelection: true,
		cursorSmoothCaretAnimation: "on",
	});
});
