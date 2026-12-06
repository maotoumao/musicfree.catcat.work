---
outline: deep
---

# Develop MusicFree plugins with AI

AI tools can understand requests and write code well enough to help you build a plugin quickly.

Use the skill at https://github.com/maotoumao/musicfree-skills with any IDE that supports skills, such as VS Code, Claude Code, or Trae. Follow these steps:

> Prerequisite: Node.js > 20.0

1. Create a folder for your project.

2. Run `npx skills add maotoumao/musicfree-skills` in the project folder to install the skill.

3. Tell the AI what you want. The skill will guide it through building a MusicFree plugin.

4. Install and test the plugin. If anything behaves unexpectedly, ask the AI to fix it.


# Example

The screenshot below shows a test in Trae using GLM4.7 (Claude Opus 4.6 works better):

![freesound](/public/img/develop-with-ai.png)

You now have a working MusicFree plugin:

![freesound](/public/img/develop-with-ai-2.png)