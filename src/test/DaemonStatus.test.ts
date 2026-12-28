import { strict as assert } from 'assert';
import { BlameMap } from '../blame/BlameMap';
import { CliDataService } from '../cli/CliDataService';

// The Changes panel's badge reads CliDataService.getDaemonStatus(). Nothing
// updated that value while Attribution v2 was on, so the panel showed "offline"
// beside a healthy daemon. The status bar's heartbeat now reports into it.
describe('CliDataService daemon status', () => {
    it('starts offline until the heartbeat has reported', () => {
        const svc = new CliDataService(new BlameMap());
        assert.equal(svc.getDaemonStatus().running, false);
        svc.dispose();
    });

    it('takes the reported status and tells its listeners once per change', () => {
        const svc = new CliDataService(new BlameMap());
        let notified = 0;
        svc.onRefresh(() => { notified++; });

        svc.setDaemonStatus({ running: true });
        assert.equal(svc.getDaemonStatus().running, true, 'the panel must see the daemon as running');
        assert.equal(notified, 1, 'the panel re-renders when the status changes');

        // The heartbeat reports every 5 seconds; an unchanged answer is not news.
        svc.setDaemonStatus({ running: true });
        svc.setDaemonStatus({ running: true });
        assert.equal(notified, 1, 'an unchanged status must not re-render the panel');

        svc.setDaemonStatus({ running: false });
        assert.equal(svc.getDaemonStatus().running, false);
        assert.equal(notified, 2);
        svc.dispose();
    });
});
