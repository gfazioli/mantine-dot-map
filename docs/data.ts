export interface PackageData {
  /** Package name as in npm, for example, `mantine-extension-template` */
  packageName: string;

  /** Description of the package, displayed below the title in documentation */
  packageDescription: string;

  /** Link to the documentation mdx file, used in "Edit this page button" */
  mdxFileUrl: string;

  /** Link to the repository on GitHub, used in header github icon and in "View source code button" */
  repositoryUrl: string;

  /** Link to the license file */
  licenseUrl?: string;

  /** Information about the author of the package */
  author: {
    /** Package author name, for example, `John Doe` */
    name: string;

    /** Author GitHub username, for example, `rtivital` */
    githubUsername: string;
  };
}

export const PACKAGE_DATA: PackageData = {
  packageName: '@gfazioli/mantine-dot-map',
  packageDescription:
    'A dotted world map for your data: routes that fly between cities, values by country and places, with no tiles and no API key.',
  mdxFileUrl: 'https://github.com/gfazioli/mantine-dot-map/blob/master/docs/docs.mdx',
  repositoryUrl: 'https://github.com/gfazioli/mantine-dot-map',
  licenseUrl: 'https://github.com/gfazioli/mantine-dot-map/blob/master/LICENSE',
  author: {
    name: 'Giovambattista Fazioli',
    githubUsername: 'gfazioli',
  },
};
