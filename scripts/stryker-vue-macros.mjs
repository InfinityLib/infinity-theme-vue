import { PluginKind, declareValuePlugin } from "@stryker-mutator/api/plugin";

const MACROS = new Set([
  "defineProps",
  "withDefaults",
  "defineEmits",
  "defineModel",
  "defineSlots",
  "defineOptions",
  "defineExpose",
]);

function isMacroCall(node) {
  return (
    node?.type === "CallExpression" &&
    node.callee.type === "Identifier" &&
    MACROS.has(node.callee.name)
  );
}

export const strykerPlugins = [
  declareValuePlugin(PluginKind.Ignore, "vue-macros", {
    shouldIgnore(path) {
      const node = path.node;
      if (isMacroCall(node)) {
        return "Vue compiler macro arguments are hoisted out of setup()";
      }
      if (node.type === "ExpressionStatement" && isMacroCall(node.expression)) {
        return "Vue compiler macro statement is hoisted out of setup()";
      }
    },
  }),
];
