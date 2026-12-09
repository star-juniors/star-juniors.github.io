---
title: Drupal access and Indico
nav_order: 7
permalink: /drupal-indico
---

# Drupal access and Indico
{: .no_toc }

{: .warning }
Drupal is reachable only through an SSH tunnel to SDCC. Until STAR moves to InvenioRDM, talks and proceedings for review go to [Indico](#2-talks-on-indico).

1. TOC
{:toc}

## 1. Drupal through an SSH tunnel

The tunnel opens a SOCKS proxy on `localhost:1088`. A [PAC file](https://star-juniors.github.io/star.pac) tells the browser to send only STAR addresses through it.

```mermaid
flowchart LR
    B[Browser] -- "*.star.bnl.gov" --> P["localhost:1088"]
    B -- "other sites" --> I[Internet]
    P == ssh ==> G[cssh.sdcc.bnl.gov] --> D[drupal.star.bnl.gov]
```

You need an SDCC account and a working [SSH key](/software/ssh/).

### Open the tunnel

Linux, macOS and WSL:

```bash
ssh -C -N -D 1088 <sdcc_user>@cssh.sdcc.bnl.gov
```

Keep the terminal open.

<details markdown="1">
<summary>Shortcut in <code>~/.ssh/config</code></summary>

```
Host star-socks
    HostName cssh.sdcc.bnl.gov
    User <sdcc_user>
    DynamicForward 127.0.0.1:1088
    Compression yes
    ServerAliveInterval 60
```

Then run `ssh -N star-socks`.
</details>

{: .note }
WSL: run the command inside [WSL](/software/wsl)
### Set up the browser

PAC URL: [`https://star-juniors.github.io/star.pac`](https://star-juniors.github.io/star.pac)

{: .note }
The PAC file sends `*.star.bnl.gov` to `127.0.0.1:1088` and everything else `DIRECT`. SDCC sites (`chat`, `docs`, `phonebook`) are reachable directly and do not go through the tunnel. The port must match the `-D 1088` of the tunnel.

**Firefox:** Settings → Network Settings → Settings… → *Automatic proxy configuration URL* → paste the URL → Reload → OK ([Mozilla help](https://support.mozilla.org/kb/connection-settings-firefox)).


**Safari** uses the macOS proxy:

1. System Settings → Wi-Fi (or your network) → Details → Proxies.
2. *Automatic proxy configuration*: on, URL `https://star-juniors.github.io/star.pac`.
3. *SOCKS proxy*: off.
4. OK, then restart Safari.

**Other browsers** use the system proxy too: on macOS as for Safari, on Windows *Settings → Network & internet → Proxy → Use setup script*, on GNOME *Network → Network Proxy → Automatic*.

{: .warning }
Do not set `localhost:1088` as a manual SOCKS proxy: all traffic then goes to BNL, and sites outside BNL stop loading.

Then open <https://drupal.star.bnl.gov/STAR/>.

### Troubleshooting

| Problem | Fix |
|:--|:--|
| `503 Service Unavailable` | The tunnel is not running. Start it again (it drops after sleep or a network change). |
| `Address already in use` | A tunnel is already open. |
| `Permission denied (publickey)` | Your key is not registered at SDCC, see [SSH](/software/ssh/). |
| Chrome ignores the proxy | Another Chrome with the same `--user-data-dir` is open. |
| `*.sdcc.bnl.gov` does not open while the tunnel runs | The browser still uses an old PAC file. Set the PAC URL above and reload it. |

## 2. Talks on Indico

```mermaid
flowchart LR
    L[Log in to Indico] --> A
    A[Upload to Indico] --> B[Email PWG conveners]
    B --> C[Update slides]
    C --> B
    B --> D[Conveners forward to STAR-talks]
    D --> E[PAC review]
```

### Log in to Indico

STAR events on [indico.bnl.gov](https://indico.bnl.gov) are visible only to STAR members. Access comes from the STAR PhoneBook, matched to your Indico account through ORCID ([Drupal instructions](https://drupal.star.bnl.gov/STAR/comp/sofi/web-access#CILOGON)).

1. Check that your ORCID is in your [PhoneBook entry](https://phonebook.sdcc.bnl.gov/STAR/#/my-overview) (SDCC login).
2. [Register with CoManage](https://docs.sdcc.bnl.gov/services/comanage/Register_for_SCDF_COmanage/). Use your BNL/SDCC account as the first identity if you have one. On first registration, wait for the approval email.
3. [Add your ORCID](https://docs.sdcc.bnl.gov/services/comanage/Add_ORCID_to_COperson/) to the CoManage entry. It should then be listed under *Identifiers* on [your CoManage page](https://comanage.sdcc.bnl.gov/registry/co_petitions/start/coef:31).
4. Log in to Indico with the **CILogon** button (*Federated Authentication* does not pass the ORCID) and choose *Brookhaven National Laboratory - SDCC.BNL.GOV* as identity provider. Accept the account merge if asked, then log out.

   <img src="/img/indico/cilogon.webp" alt="CILogon identity provider: Brookhaven National Laboratory - SDCC.BNL.GOV" width="420">

5. PhoneBook syncs to Indico every hour at 20 minutes past. After the next sync, log in again with CILogon in a private window and open the [test event](https://indico.bnl.gov/event/34407/). If it opens, you are done.

#### Indico login problems

| Problem | Fix |
|:--|:--|
| `Access Denied` on the test event | Redo steps 4 and 5 in this order: CILogon login, wait for the next sync, log out and in again in a private window. |
| Still `Access Denied` a few hours later | Your PhoneBook record has no ORCID, or its email differs from the one in Indico, or you have duplicate Indico accounts. Ask in the [Mattermost channel](https://chat.sdcc.bnl.gov/star/channels/indico--phonebook-integration). |
| `The identifier "http://cilogon.org/..." is not registered` | You picked a different identity provider than the one you enrolled with, or the enrollment is not approved yet (about one business day). Use the provider you enrolled with and do not enroll again. |
| `You do not have any current roles` | Enrollment is waiting for approval. Wait for the confirmation email. |
| Link in the CoManage email gives `404 Not Found` | Write to [RT-RACF-UserAccounts@bnl.gov](mailto:RT-RACF-UserAccounts@bnl.gov). |
| SDCC login asks for a one-time code | The code comes from your authenticator app, not email. [Reset MFA](https://docs.sdcc.bnl.gov/access/authentication/mfa-deletion/) or [enroll a new one](https://account.sdcc.bnl.gov/otpenroll). |
| `File not found` after the SDCC login, `mismatching_state`, `KeyError: 'email'` | Retry in a private window. If it persists, ask in the channel. |
| Test event opens, but some other events do not | Your access works; those events are restricted by their organizers. |
