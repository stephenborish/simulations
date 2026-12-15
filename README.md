# Science simulations

Independent, single-page HTML simulations. Each simulation has its own public URL and can be embedded separately.

## The Role of Enzymes in DNA Replication

[Open the animation](https://stephenborish.github.io/simulations/dna-replication.html). Scroll to move through the animation and its accompanying explanations.

## Transcribe and Translate a Gene

[Open the activity](https://stephenborish.github.io/simulations/transcribe-and-translate.html). Choose a gene, then transcribe and translate it step by step. Courtesy of the Genetic Science Learning Center, University of Utah ([learn.genetics.utah.edu](https://learn.genetics.utah.edu/content/basics/transcribe/)), shared with permission. Its video clips stream from the Center's video host, so it needs an internet connection.

```html
<iframe src="https://stephenborish.github.io/simulations/transcribe-and-translate.html" title="Transcribe and Translate a Gene" width="100%" height="600" style="border: 0; display: block;" allow="autoplay; fullscreen; encrypted-media" allowfullscreen></iframe>
```

## Peroxidase Lab Walkthrough

[Open the walkthrough](https://stephenborish.github.io/simulations/peroxidase-lab-walkthrough.html). An animated, step-by-step run-through of the turnip peroxidase lab: connecting the colorimeter in Google Chrome, calibrating, inserting the cuvette, and Investigations 1–4. Use Play, the step buttons, or the arrow keys and space bar.

```html
<iframe src="https://stephenborish.github.io/simulations/peroxidase-lab-walkthrough.html" title="Peroxidase Lab Walkthrough" width="100%" height="720" style="border: 0; display: block;" allowfullscreen></iframe>
```

## Enzyme Lab: Interactive Walkthrough

Two versions of the turnip peroxidase lab walkthrough. Each step plays a short animation of the bench work, then asks a question.

- [Student version](https://stephenborish.github.io/simulations/enzymelab/student/): students answer each check before moving on, write predictions, and see their score and predictions at the end.
- [Class version](https://stephenborish.github.io/simulations/enzymelab/class/): for the projector. Each question appears on the video; click Reveal answer or press the space bar.

```html
<iframe src="https://stephenborish.github.io/simulations/enzymelab/student/" title="Enzyme Lab Walkthrough" width="100%" height="900" style="border: 0; display: block;" allowfullscreen></iframe>
```

## Generate a public link and iframe code

Use **link-generator.html**, included alongside this README:

1. Download `link-generator.html` and open it in your browser, or open its published GitHub Pages address.
2. In GitHub, open the simulation's HTML file and copy the address from your browser. Example: `https://github.com/YOUR-USERNAME/science-simulations/blob/main/Slope.html`.
3. Paste the address into the generator. Set the simulation title and iframe height.
4. Click **Generate link & embed**, then **Copy URL** or **Copy iframe**.

The generator runs locally without external dependencies. GitHub's README viewer cannot run an interactive form, so the converter is a separate HTML file. Clicking an HTML file inside GitHub shows its source; download it to run locally or use its published Pages URL.

If uploaded to the repository root, the converter's public address is:

`https://YOUR-USERNAME.github.io/science-simulations/link-generator.html`

Replace `YOUR-USERNAME` and `science-simulations` with your actual GitHub owner and repository name. You can then replace the placeholder address below with your converter's real public URL:

[Open the link and iframe generator](https://stephenborish.github.io/simulations/link-generator.html)

## Enable hosting once

In **Settings → Pages → Build and deployment**, choose:

- **Source:** Deploy from a branch
- **Branch:** main
- **Folder:** /(root)

Save and wait for deployment to succeed. The generator creates an expected URL; it does not turn on GitHub Pages or verify deployment.

If you publish another branch, a `/docs` folder, or a custom domain, update **Hosting settings** in the generator. Enter the full branch name, including any slash. This tool is intended for branch-based publishing; custom build workflows may publish different paths.

## Upload more simulations

Use **Add file → Upload files**, upload each HTML file, and commit changes. Each file must have a unique path. Keep filenames consistent: `Slope.html` and `slope.html` are different addresses.

To update a simulation while keeping its link, replace the file at the same path. The simulations do not need to link to one another.

## Iframe for Slope Practice

Replace `YOUR-USERNAME` and `YOUR-REPOSITORY` below, or use the generator to fill them in automatically:

```html
<iframe
  src="https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/Slope.html"
  title="Slope Practice"
  width="100%"
  height="1000"
  style="border: 0; display: block;"
  loading="lazy"
  allowfullscreen>
</iframe>
```

Paste iframe code into the destination page's HTML editor or embed-code field. Adjust the height as needed. The width follows the available page width; iframe height does not automatically follow the simulation's content. The destination platform must permit iframe embeds.

## Reference

[GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
