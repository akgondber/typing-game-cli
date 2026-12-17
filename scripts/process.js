import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import {fdir as Fdir} from 'fdir';

const MIN_LEN = 390;
const MAX_LEN = 450;

function buildChunks(text) {
	const cleanText = text.replaceAll(/\s+/gv, ' ').trim();
	const segmenter = new Intl.Segmenter('en', {granularity: 'sentence'});
	const rawSentences = [...segmenter.segment(cleanText)]
		.map(s => s.segment.trim())
		.filter(s => s.length > 0 && s.length <= MAX_LEN);

	const result = [];
	let index_ = 0;

	while (index_ < rawSentences.length) {
		let currentChunk = '';
		let index = index_;
		let isFoundValidChunk = false;

		while (index < rawSentences.length) {
			const candidate = currentChunk
				? `${currentChunk} ${rawSentences[index]}`
				: rawSentences[index];

			if (candidate.length > MAX_LEN) {
				break;
			}

			currentChunk = candidate;

			if (currentChunk.length >= MIN_LEN && currentChunk.length <= MAX_LEN) {
				result.push(currentChunk);
				index_ = index + 1;
				isFoundValidChunk = true;
				break;
			}

			index++;
		}

		if (!isFoundValidChunk) {
			index_++;
		}
	}

	return result;
}

const [inputPath, outputFileName, ...tags] = process.argv.slice(2);

if (inputPath && outputFileName) {
	try {
		const stat = await fs.stat(inputPath);
		let filesToProcess = [];

		if (stat.isDirectory()) {
			filesToProcess = await new Fdir()
				.withFullPaths()
				.filter(filePath => filePath.endsWith('.txt'))
				.crawl(inputPath)
				.withPromise();
		} else {
			filesToProcess = [inputPath];
		}

		if (filesToProcess.length === 0) {
			console.log('No files found to process.');
		} else {
			const contents = await Promise.all(
				filesToProcess.map(file => fs.readFile(file, 'utf8')),
			);
			const fullText = contents.join(' ');

			const sentences = buildChunks(fullText);
			const outputData = {
				sentences,
				tags: tags.length > 0 ? tags : ['literature'],
			};

			const outputPath = path.resolve(outputFileName);
			await fs.writeFile(
				outputPath,
				JSON.stringify(outputData, null, '\t'),
				'utf8',
			);

			console.log(`Done! Blocks generated: ${sentences.length}`);
			console.log(`File saved: ${outputPath}`);
		}
	} catch (error) {
		console.error('Execution error:', error.message);
		process.exitCode = 1;
	}
} else {
	console.error(
		'Usage: node process.js <path_to_file_or_folder> <output_file.json> [tag1 tag2 ...]',
	);
	process.exitCode = 1;
}
