/**
 * Helper utility to beautify and format XML strings with consistent indentation.
 */
export function formatXML(xml: string): string {
  let indent = '';
  const tab = '  ';
  let formatted = '';
  
  // Remove whitespace between tags, then split by tags
  const nodes = xml.replace(/>\s*</g, '><').split(/(?=<)/);
  
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    
    if (node.startsWith('</')) {
      // Closing tag: reduce indent first, then append
      indent = indent.substring(tab.length);
      formatted += indent + node + '\n';
    } else if (node.startsWith('<?') || node.endsWith('/>')) {
      // Declaration or self-closing tag: append with current indent, no indent change
      formatted += indent + node + '\n';
    } else if (node.startsWith('<')) {
      // Opening tag: append with current indent, then increase indent
      formatted += indent + node + '\n';
      indent += tab;
    } else {
      // Plain text or data node: append with current indent
      formatted += indent + node + '\n';
    }
  }
  
  return formatted.trim();
}
