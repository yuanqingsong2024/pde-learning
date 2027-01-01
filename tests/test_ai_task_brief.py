"""Browser smoke tests; python -m pip install playwright && playwright install chromium."""
import contextlib
import functools
import http.server
import pathlib
import threading
import unittest
from playwright.sync_api import expect, sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]


class SilentHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


@contextlib.contextmanager
def serve():
    handler = functools.partial(SilentHandler, directory=str(ROOT.parent))
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f'http://127.0.0.1:{server.server_port}/{ROOT.name}'
        finally:
            server.shutdown()
            thread.join()


class TaskBriefTest(unittest.TestCase):
    def test_desktop_mobile_flow(self):
        with serve() as base, sync_playwright() as p:
            browser = p.chromium.launch()
            for width, height in ((1280, 900), (390, 844)):
                with self.subTest(viewport=width):
                    context = browser.new_context(viewport={'width': width, 'height': height}, accept_downloads=True,
                                                  permissions=['clipboard-read', 'clipboard-write'])
                    external = []
                    def filter_route(route):
                        if route.request.url.startswith(base + '/'):
                            route.continue_()
                        else:
                            external.append(route.request.url)
                            route.abort()
                    context.route('**/*', filter_route)
                    page = context.new_page()
                    # Enter through the site's actual homepage card, not only a direct URL.
                    page.goto(base + '/index.html', wait_until='networkidle')
                    page.get_by_role('link', name='生成任务书 →').click()
                    page.wait_for_url('**/tools/ai-task-brief.html')
                    # The existing homepage may use external fonts; the new tool must not.
                    external.clear()
                    errors = []
                    page.on('pageerror', lambda error: errors.append(str(error)))
                    page.reload(wait_until='networkidle')
                    self.assertIn('0/8', page.locator('#readiness').inner_text())
                    # The legacy homepage persists unrelated preferences in the same origin.
                    # Capture state on tool entry; the draft tool must add or alter none.
                    storage_before = page.evaluate('[Object.entries(localStorage).sort(), Object.entries(sessionStorage).sort()]')
                    cookies_before = context.cookies()
                    page.locator('#sample').click()
                    self.assertIn('8/8', page.locator('#readiness').inner_text())
                    self.assertIn('待人工审阅草稿', page.locator('#preview').inner_text())
                    self.assertIn('模拟场景', page.locator('#preview').inner_text())
                    self.assertIn('不做批量导出', page.locator('#preview').inner_text())
                    self.assertEqual(page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), True)
                    page.locator('#approval').fill('  ')
                    self.assertIn('7/8', page.locator('#readiness').inner_text())
                    self.assertIn('待填写：需要人工批准', page.locator('#checklist').inner_text())
                    page.locator('#goal').fill('测试文本 <b>不应成为元素</b> & 资料')
                    self.assertIn('&lt;b&gt;', page.locator('#preview').inner_text())
                    self.assertEqual(page.locator('#preview b').count(), 0)
                    with page.expect_download() as download_info:
                        page.locator('#download').click()
                    download = download_info.value
                    self.assertEqual(download.suggested_filename, 'ai-delivery-brief.md')
                    self.assertIn('【待补充】', pathlib.Path(download.path()).read_text())
                    page.locator('#copy').click()
                    expect(page.locator('#feedback')).to_contain_text('已复制')
                    self.assertIn('待人工审阅草稿', page.evaluate('navigator.clipboard.readText()'))
                    page.once('dialog', lambda dialog: dialog.dismiss())
                    page.locator('#clear').click()
                    self.assertIn('7/8', page.locator('#readiness').inner_text())
                    page.once('dialog', lambda dialog: dialog.accept())
                    page.locator('#clear').click()
                    self.assertIn('0/8', page.locator('#readiness').inner_text())
                    page.locator('#sample').click()
                    page.reload(wait_until='networkidle')
                    self.assertIn('0/8', page.locator('#readiness').inner_text())
                    self.assertEqual(external, [])
                    self.assertEqual(page.evaluate('[Object.entries(localStorage).sort(), Object.entries(sessionStorage).sort()]'), storage_before)
                    self.assertEqual(context.cookies(), cookies_before)
                    self.assertEqual(errors, [])
                    page.get_by_role('link', name='返回 Prompt 工作台 →').click()
                    page.wait_for_url('**/index.html#lab')
                    page.get_by_role('link', name='AI 交付任务书生成器').click()
                    page.wait_for_url('**/tools/ai-task-brief.html')
                    # Follow the next-step link through the actual site entry and
                    # download the reusable record at the GitHub Pages subpath.
                    external.clear()
                    page.get_by_role('link', name='用真实工程案例学习验收 →').click()
                    page.wait_for_url('**/tools/ai-delivery-acceptance.html')
                    expect(page.get_by_role('heading', level=1)).to_have_text('AI 说“完成了”，我怎么验收？')
                    expect(page.get_by_text('历史验收基于', exact=False)).to_be_visible()
                    self.assertEqual(page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), True)
                    with page.expect_download() as review_download:
                        page.get_by_role('link', name='下载验收记录（Markdown）').click()
                    downloaded = review_download.value
                    self.assertEqual(downloaded.suggested_filename, 'ai-delivery-acceptance-template.md')
                    self.assertEqual(pathlib.Path(downloaded.path()).read_bytes(),
                                     (ROOT / 'docs' / 'ai-delivery-acceptance-template.md').read_bytes())
                    self.assertIn('未执行', pathlib.Path(downloaded.path()).read_text())
                    self.assertEqual(external, [])
                    page.get_by_role('link', name='返回任务书生成器').click()
                    page.wait_for_url('**/tools/ai-task-brief.html')
                    self.assertIn('0/8', page.locator('#readiness').inner_text())
                    self.assertEqual(external, [])
                    self.assertEqual(page.evaluate('[Object.entries(localStorage).sort(), Object.entries(sessionStorage).sort()]'), storage_before)
                    self.assertEqual(context.cookies(), cookies_before)
                    self.assertEqual(errors, [])
                    context.close()
            browser.close()


if __name__ == '__main__':
    unittest.main()
