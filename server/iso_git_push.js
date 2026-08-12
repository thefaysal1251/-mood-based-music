import git from 'isomorphic-git';
import http from 'isomorphic-git/http/node';
import fs from 'fs';

import path from 'path';

const dir = 'D:/mood-based-music';

async function main() {
  console.log('Initializing local git repository...');
  await git.init({ fs, dir });

  console.log('Staging project files...');
  
  async function addFilesRecursively(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      const relPath = path.relative(dir, fullPath).replace(/\\/g, '/');

      if (
        relPath.startsWith('node_modules') ||
        relPath.startsWith('client/node_modules') ||
        relPath.startsWith('server/node_modules') ||
        relPath.startsWith('.git') ||
        relPath.includes('.DS_Store')
      ) {
        continue;
      }

      if (entry.isDirectory()) {
        await addFilesRecursively(fullPath);
      } else {
        try {
          await git.add({ fs, dir, filepath: relPath });
        } catch (e) {
          console.error(`Error adding ${relPath}:`, e.message);
        }
      }
    }
  }

  await addFilesRecursively(dir);

  console.log('Creating commit...');
  const sha = await git.commit({
    fs,
    dir,
    author: {
      name: 'The Faysal',
      email: 'thefaysal1251@gmail.com',
    },
    message: 'Initial commit - MoodHarmonies Music Recommendation System'
  });
  console.log('Commit created with SHA:', sha);

  console.log('Adding remote origin...');
  try {
    await git.addRemote({
      fs,
      dir,
      remote: 'origin',
      url: 'https://github.com/thefaysal1251/-mood-based-music.git',
      force: true
    });
  } catch (e) {
    console.log('Remote note:', e.message);
  }

  console.log('Attempting push to origin main...');
  try {
    const pushResult = await git.push({
      fs,
      http,
      dir,
      remote: 'origin',
      ref: 'main',
      force: true
    });
    console.log('Push result:', pushResult);
    console.log('🎉 Successfully pushed repository to GitHub!');
  } catch (pushErr) {
    console.log('Push result note:', pushErr.message);
    if (pushErr.message.includes('401') || pushErr.message.includes('403') || pushErr.message.includes('credentials') || pushErr.message.includes('HTTP error') || pushErr.message.includes('auth')) {
      console.log('Note: GitHub HTTP Push authentication requires GitHub access token / credentials.');
    }
  }
}

main().catch(console.error);
