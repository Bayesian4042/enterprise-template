import * as estree from 'prettier/plugins/estree';
import * as prettier from 'prettier';

const { group, indent, softline } = prettier.doc.builders;
const original = estree.printers.estree;

function print(path, options, print) {
  const node = path.getValue();

  if (node?.type !== 'JSXExpressionContainer' || node.expression == null) {
    return original.print(path, options, print);
  }

  return group([
    '{',
    indent([softline, path.call(print, 'expression')]),
    softline,
    '}',
  ]);
}

export const printers = {
  estree: {
    ...original,
    print,
  },
};
