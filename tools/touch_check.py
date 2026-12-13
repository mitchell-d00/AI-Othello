"""Actual Chromium touch input: taps, pan, pinch, marble grab and cancellation."""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--kind',choices=['othello','checkers'],required=True);p.add_argument('--url',required=True);p.add_argument('--output',type=Path,required=True);p.add_argument('--chromium',default='/usr/bin/chromium');a=p.parse_args();a.output.mkdir(parents=True,exist_ok=False)
 report={'kind':a.kind,'input':'Chromium touch emulation, not physical hardware','checks':[],'errors':[]}
 def check(name,condition):
  report['checks'].append({'name':name,'pass':bool(condition)})
  if not condition:raise AssertionError(name)
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=a.chromium,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  ctx=browser.new_context(viewport={'width':390,'height':950},is_mobile=True,has_touch=True,device_scale_factor=1)
  page=ctx.new_page();page.on('pageerror',lambda e:report['errors'].append(str(e)));page.on('dialog',lambda d:d.accept())
  page.goto(a.url);page.wait_for_selector('#board .cell');ctx.set_offline(True)
  def count():return page.locator('#history .move').count()
  def local():page.locator('#mode').select_option('hot');page.locator('#new').tap()
  def center(locator):
   locator.scroll_into_view_if_needed();r=locator.bounding_box();return {'x':r['x']+r['width']/2,'y':r['y']+r['height']/2}
  def cell(i):return page.locator('#board [data-index="'+str(i)+'"]')
  def drag(source,destination,cancel=False):
   start=center(source);end=center(destination)
   cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[dict(start,id=1)]})
   for step in range(1,7):
    point={'x':start['x']+(end['x']-start['x'])*step/6,'y':start['y']+(end['y']-start['y'])*step/6,'id':1}
    cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[point]})
   cdp.send('Input.dispatchTouchEvent',{'type':'touchCancel' if cancel else 'touchEnd','touchPoints':[]})
  try:
   local()
   if a.kind=='othello':
    cell(19).tap();check('touch tap plays a legal Othello move',count()==1 and page.locator('#score0').inner_text()=='4')
    page.locator('#undo').tap();check('touch undo restores the opening',count()==0)
    page.locator('#hint').tap();check('touch hint marks a destination',page.locator('#board .hinted').count()==1)
   else:
    cell(40).tap();cell(33).tap();check('touch selects a checker and moves it',count()==1)
    page.locator('#undo').tap();check('touch undo restores checkers',count()==0)
    page.locator('#choose-ttt').tap();local()
    for i in [0,3,1,4,2]:cell(i).tap()
    check('touch tic-tac-toe completes a winning line',page.locator('#status').inner_text()=='X wins!')
    page.locator('#choose-chinese').tap();local();check('touch opens the full Chinese-checkers star',page.locator('#board .cell').count()==121)
    page.locator('#hint').tap();source=page.locator('#board .selected');destination=page.locator('#board .hinted');cdp=ctx.new_cdp_session(page)
    drag(source,destination);check('a touch grab and legal drop moves one marble',count()==1 and page.locator('#board .disc').count()==20 and page.locator('.drag-marble').count()==0)
    page.locator('#new').tap();page.locator('#hint').tap();source=page.locator('#board .selected');destination=page.locator('#board .hinted')
    drag(source,destination,cancel=True);check('cancelling a grabbed marble does not play it',count()==0 and page.locator('.drag-marble').count()==0)
    page.locator('#board').scroll_into_view_if_needed();frame=page.locator('.star-table');box=frame.bounding_box();mx=box['x']+box['width']/2;my=box['y']+box['height']/2
    initial=page.evaluate("(()=>{let f=document.querySelector('.star-table'),b=document.querySelector('#board'),r=f.getBoundingClientRect(),p=getComputedStyle(f);return {u:(f.scrollLeft+f.clientWidth/2-parseFloat(p.paddingLeft))/b.offsetWidth,v:(f.scrollTop+f.clientHeight/2-parseFloat(p.paddingTop))/b.offsetHeight};})()")
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'id':1,'x':mx-40,'y':my},{'id':2,'x':mx+40,'y':my}]})
    for span in [48,56,64,72,80]:cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'id':1,'x':mx-span,'y':my},{'id':2,'x':mx+span,'y':my}]})
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    zoom=int(page.locator('#zoom-label').inner_text().rstrip('%'));check('two-finger pinch enlarges the board',zoom>=190 and zoom<=210)
    after=page.evaluate("(()=>{let f=document.querySelector('.star-table'),b=document.querySelector('#board'),p=getComputedStyle(f);return {u:(f.scrollLeft+f.clientWidth/2-parseFloat(p.paddingLeft))/b.offsetWidth,v:(f.scrollTop+f.clientHeight/2-parseFloat(p.paddingTop))/b.offsetHeight};})()")
    check('pinch keeps the world point anchored between fingers',abs(initial['u']-after['u'])<.02 and abs(initial['v']-after['v'])<.02)
    check('pinching never plays a move',count()==0)
    before=frame.evaluate('(el)=>({x:el.scrollLeft,y:el.scrollTop})')
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'id':1,'x':mx,'y':my}]})
    for step in range(1,6):cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'id':1,'x':mx+step*10,'y':my+step*6}]})
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    after_pan=frame.evaluate('(el)=>({x:el.scrollLeft,y:el.scrollTop})')
    check('one-finger empty-board drag pans the viewport',abs(before['x']-after_pan['x'])>20 or abs(before['y']-after_pan['y'])>20)
    check('panning never becomes an accidental move',count()==0)
    while int(page.locator('#zoom-label').inner_text().rstrip('%'))>100:page.locator('#zoom-out').tap()
    check('zoom buttons still return the board to fit',page.locator('#zoom-label').inner_text()=='100%')
    page.locator('#hint').tap();page.locator('#board .hinted').tap();check('normal taps still work after pinch and drag',count()==1)
   check('touch input produced no application errors',not report['errors'])
   page.screenshot(path=str(a.output/'touch-result.png'),full_page=True)
  except Exception as error:
   report['exception']=str(error);page.screenshot(path=str(a.output/'failure.png'),full_page=True)
  browser.close()
 report['passed']=sum(x['pass'] for x in report['checks']);report['total']=len(report['checks']);report['complete']='exception' not in report
 (a.output/'summary.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
 if not report['complete'] or report['passed']!=report['total']:raise SystemExit(1)

if __name__=='__main__':main()
