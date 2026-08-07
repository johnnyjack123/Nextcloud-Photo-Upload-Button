/**
 * Event Upload – adds a "Fotos hochladen" entry to Nextcloud's native "+ New"
 * menu (works in the Files app and, most importantly, on public shares).
 *
 * It reuses Nextcloud's own upload machinery (@nextcloud/upload), so uploads
 * get chunking (large files/videos), automatic retries and correct public/
 * private endpoint + auth handling for free. The current folder is taken from
 * the menu context, so uploads always land in the folder the user is viewing –
 * including sub-folders of a share.
 */

console.log('PhotoUpload script loaded')

import {
	addNewFileMenuEntry,
	NewMenuEntryCategory,
	Permission,
	getUniqueName,
} from '@nextcloud/files'
import { getUploader } from '@nextcloud/upload'

const APP_ID = 'eventupload'
const isPublic = window.location.pathname.includes('/s/')

// Material Design "camera" icon
const ICON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M4 4h3l2-2h6l2 2h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2m8 3a5 5 0 0 0-5 5 5 5 0 0 0 5 5 5 5 0 0 0 5-5 5 5 0 0 0-5-5m0 2a3 3 0 0 1 3 3 3 3 0 0 1-3 3 3 3 0 0 1-3-3 3 3 0 0 1 3-3"/></svg>'

/**
 * Tiny status toast (bottom center) so guests get clear feedback while many
 * files upload. Kept dependency-free on purpose.
 */
function createStatus(total) {
	const el = document.createElement('div')
	Object.assign(el.style, {
		position: 'fixed',
		bottom: '24px',
		left: '50%',
		transform: 'translateX(-50%)',
		zIndex: '100000',
		background: 'var(--color-main-background, #fff)',
		color: 'var(--color-main-text, #000)',
		border: '1px solid var(--color-border, #ccc)',
		borderRadius: 'var(--border-radius-large, 12px)',
		padding: '12px 18px',
		boxShadow: '0 2px 12px rgba(0,0,0,0.25)',
		font: '14px var(--font-face, sans-serif)',
		maxWidth: '90vw',
	})
	document.body.appendChild(el)

	return {
		progress(finished, done, failed) {
			el.textContent = `Uploading … ${finished}/${total}`
				+ (failed ? ` (${failed} failed)` : '')
		},
		finish(done, failed) {
			el.textContent = failed
				? `${done}/${total} uploaded – ${failed} failed.`
				: `✓ ${done} Photo${done === 1 ? '' : 's'} uploaded.`
			el.style.borderColor = failed
				? 'var(--color-error, #e9322d)'
				: 'var(--color-success, #2d7b2d)'
			setTimeout(() => el.remove(), failed ? 6000 : 3000)
		},
		fail(message) {
			el.textContent = message
			el.style.borderColor = 'var(--color-error, #e9322d)'
			setTimeout(() => el.remove(), 6000)
		},
	}
}

async function uploadFiles(folder, content, files) {
	const status = createStatus(files.length)

	let uploader
	try {
		uploader = getUploader(isPublic)
		uploader.destination = folder
	} catch (error) {
		console.error('[eventupload] Uploader could not be initialized:', error)
		status.fail('Fehler: Upload could not proceed.')
		return
	}

	// Avoid name collisions (the classic "some photos silently failed" bug on
	// upload-only shares where overwriting is not permitted): rename against
	// what already exists in the folder AND against names picked in this batch.
	const used = new Set(
		(content || [])
			.map((node) => node && node.basename)
			.filter(Boolean),
	)

	let done = 0
	let failed = 0

	const jobs = files.map((file) => {
		const name = getUniqueName(file.name, Array.from(used))
		used.add(name)
		return uploader
			.upload(name, file)
			.then(() => { done += 1 })
			.catch((error) => {
				failed += 1
				console.error('[eventupload] Upload failed:', file.name, error)
			})
			.then(() => status.progress(done + failed, done, failed))
	})

	await Promise.all(jobs)
	status.finish(done, failed)
	// No manual reload: @nextcloud/upload emits the file-created events itself,
	// so the file list refreshes in place.
}

function openPicker(folder, content) {
	const input = document.createElement('input')
	input.type = 'file'
	input.accept = 'image/*,video/*'
	input.multiple = true
	input.style.display = 'none'
	document.body.appendChild(input)

	input.addEventListener(
		'change',
		() => {
			const files = Array.from(input.files || [])
			input.remove()
			if (files.length) {
				uploadFiles(folder, content, files)
			}
		},
		{ once: true },
	)

	input.click()
}

addNewFileMenuEntry({
	id: 'eventupload-photos',
	displayName: 'Upload photos',
	iconSvgInline: ICON_SVG,
	category: NewMenuEntryCategory.UploadFromDevice,
	order: 0,
	// Only show where the user may actually create files (hides on read-only shares)
	enabled: (folder) => Boolean((folder.permissions ?? 0) & Permission.CREATE),
	handler: (folder, content) => openPicker(folder, content),
})
