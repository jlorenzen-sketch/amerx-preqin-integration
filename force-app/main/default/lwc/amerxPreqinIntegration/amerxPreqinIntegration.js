import { LightningElement, api, track } from 'lwc';

const ASSET_CLASS_OPTIONS = [
        { label: 'All Asset Classes', value: '' },
        { label: 'Hedge Funds',       value: 'hf' },
        { label: 'Infrastructure',    value: 'inf' },
        { label: 'Natural Resources', value: 'nr' },
        { label: 'Private Debt',      value: 'pd' },
        { label: 'Private Equity',    value: 'pe' },
        { label: 'Real Estate',       value: 're' },
        { label: 'SEC',               value: 'sec' },
        { label: 'Venture Capital',   value: 'vc' },
    ],
    FIRST_PAGE = 1,
    MOCK_CONTACTS = [
        { hf: false, id: 1,  inf: false, location: 'Sacramento', name: 'Margaret Delacroix', nr: false, pd: true,  pe: false, re: true,  sec: false, status: 'No Sub', vc: false },
        { hf: true,  id: 2,  inf: false, location: 'Bethesda',   name: 'Thomas Whitfield',   nr: false, pd: false, pe: false, re: false, sec: false, status: 'No Sub', vc: false },
        { hf: false, id: 3,  inf: false, location: 'Sacramento', name: 'Sandra Okonkwo',     nr: false, pd: false, pe: true,  re: false, sec: false, status: 'No Sub', vc: false },
        { hf: false, id: 4,  inf: false, location: 'Sacramento', name: 'James Hartley',      nr: true,  pd: false, pe: false, re: false, sec: false, status: 'No Sub', vc: true  },
        { hf: false, id: 5,  inf: true,  location: 'Sacramento', name: 'Patricia Nguyen',    nr: false, pd: false, pe: false, re: true,  sec: false, status: 'No Sub', vc: false },
        { hf: true,  id: 6,  inf: false, location: 'Bethesda',   name: 'Robert Eisenberg',   nr: false, pd: true,  pe: false, re: false, sec: false, status: 'No Sub', vc: false },
        { hf: false, id: 7,  inf: false, location: 'Sacramento', name: 'Denise Carmichael',  nr: false, pd: false, pe: true,  re: false, sec: true,  status: 'No Sub', vc: false },
        { hf: false, id: 8,  inf: true,  location: 'Sacramento', name: 'Kevin Abramowitz',   nr: false, pd: false, pe: false, re: false, sec: false, status: 'No Sub', vc: false },
        { hf: false, id: 9,  inf: false, location: 'Sacramento', name: 'Laura Steinberg',    nr: false, pd: true,  pe: false, re: false, sec: false, status: 'No Sub', vc: true  },
        { hf: true,  id: 10, inf: false, location: 'Sacramento', name: 'Marcus Delgado',     nr: false, pd: false, pe: false, re: true,  sec: false, status: 'No Sub', vc: false },
    ],
    PAGE_SIZE = 10,
    PREQIN_DATA = {
        firmName: 'CalPERS — California Public Employees\' Retirement System',
        investorDetails: {
            allocationsToAlternatives: { currentAllocation: '11.8%', targetAllocation: '13%',  totalCommitted: '$55.2B' },
            firmOverview:              { aum: '$467.4B', beneficiaries: '2.1M', founded: '1932', hq: 'Sacramento, CA', type: 'Public Pension Fund' },
            hedgeFunds:                { lastUpdated: '06/12/2023', note: 'Exited hedge fund program', status: 'Redeemed 2014' },
            infrastructure:            { activeManagers: 17, committed: '$5.8B',  focus: 'Core Infrastructure',   lastUpdated: '06/12/2023' },
            naturalResources:          { activeManagers: 12, committed: '$3.2B',  focus: 'Timber, Agriculture',   lastUpdated: '06/12/2023' },
            privateDebt:               { activeManagers: 22, committed: '$8.9B',  lastUpdated: '18/08/2023', strategy: 'Direct Lending, Mezzanine' },
            privateEquity:             { activeManagers: 48, committed: '$21.4B', lastUpdated: '06/12/2023', vintageRange: '2005–2023' },
            realEstate:                { activeManagers: 31, committed: '$14.1B', focus: 'Core, Value-Add',       lastUpdated: '06/12/2023' },
        }
    },
    dotClass = (active) => {
        if (active) {
            return 'dot dot--active';
        }
        return 'dot dot--inactive';
    },
    formatKey = (key) =>
        key
            .replace(/(?<upper>[A-Z])/gu, ' $<upper>')
            .replace(/^(?<first>.)/u, (str) => str.toUpperCase()),
    tabClass = (activeTab, tabName) => {
        if (activeTab === tabName) {
            return 'preqin-tab preqin-tab--active';
        }
        return 'preqin-tab';
    };

export default class AmerxPreqinIntegration extends LightningElement {
    @api recordId;

    @track activePreqinTab = 'investor';
    @track contactSearch = '';
    @track currentPage = FIRST_PAGE;
    @track expandedSections = {};
    @track selectedAssetClass = '';

    assetClassOptions = ASSET_CLASS_OPTIONS;
    firmName = PREQIN_DATA.firmName;

    get filteredContacts() {
        let contacts = MOCK_CONTACTS;
        if (this.contactSearch) {
            const query = this.contactSearch.toLowerCase();
            contacts = contacts.filter(
                (contact) =>
                    contact.name.toLowerCase().includes(query) ||
                    contact.location.toLowerCase().includes(query)
            );
        }
        if (this.selectedAssetClass) {
            contacts = contacts.filter((contact) => contact[this.selectedAssetClass]);
        }
        return contacts;
    }

    get pagedContacts() {
        const start = (this.currentPage - FIRST_PAGE) * PAGE_SIZE;
        return this.filteredContacts.slice(start, start + PAGE_SIZE).map((contact) => ({
            hfClass:  dotClass(contact.hf),
            id:       contact.id,
            infClass: dotClass(contact.inf),
            location: contact.location,
            name:     contact.name,
            nrClass:  dotClass(contact.nr),
            pdClass:  dotClass(contact.pd),
            peClass:  dotClass(contact.pe),
            reClass:  dotClass(contact.re),
            secClass: dotClass(contact.sec),
            status:   contact.status,
            vcClass:  dotClass(contact.vc),
        }));
    }

    get hasPrevious()        { return this.currentPage > FIRST_PAGE; }
    get hasNext()            { return this.currentPage * PAGE_SIZE < this.filteredContacts.length; }
    get isPreviousDisabled() { return !this.hasPrevious; }
    get isNextDisabled()     { return !this.hasNext; }

    get investorTabClass() { return tabClass(this.activePreqinTab, 'investor'); }
    get fundMgrTabClass()  { return tabClass(this.activePreqinTab, 'fundmgr'); }

    get sections() {
        const details = PREQIN_DATA.investorDetails,
            sectionDefs = [
                { detail: details.firmOverview,              key: 'firmOverview',             label: 'Firm Overview' },
                { detail: details.allocationsToAlternatives, key: 'allocationsToAlternatives', label: 'Allocations to Alternatives' },
                { detail: details.privateEquity,             key: 'privateEquity',            label: `Private Equity [Last Updated: ${details.privateEquity.lastUpdated}]` },
                { detail: details.privateDebt,               key: 'privateDebt',              label: `Private Debt [Last Updated: ${details.privateDebt.lastUpdated}]` },
                { detail: details.realEstate,                key: 'realEstate',               label: `Real Estate [Last Updated: ${details.realEstate.lastUpdated}]` },
                { detail: details.naturalResources,          key: 'naturalResources',         label: `Natural Resources [Last Updated: ${details.naturalResources.lastUpdated}]` },
                { detail: details.infrastructure,            key: 'infrastructure',           label: `Infrastructure [Last Updated: ${details.infrastructure.lastUpdated}]` },
                { detail: details.hedgeFunds,                key: 'hedgeFunds',               label: `Hedge Funds [Last Updated: ${details.hedgeFunds.lastUpdated}]` },
            ];
        return sectionDefs.map((section) => {
            const isExpanded = Boolean(this.expandedSections[section.key]);
            let iconName = 'utility:chevronright';
            if (isExpanded) {
                iconName = 'utility:chevrondown';
            }
            return {
                expanded: isExpanded,
                iconName,
                key:   section.key,
                label: section.label,
                rows:  Object.entries(section.detail).map(([fieldKey, fieldVal]) => ({
                    key:   fieldKey,
                    label: formatKey(fieldKey),
                    value: fieldVal,
                })),
            };
        });
    }

    handleAssetClassChange(event) {
        this.selectedAssetClass = event.detail.value;
        this.currentPage = FIRST_PAGE;
    }

    handleSearchChange(event) {
        this.contactSearch = event.target.value;
        this.currentPage = FIRST_PAGE;
    }

    handlePrevious() {
        if (this.hasPrevious) {
            this.currentPage -= FIRST_PAGE;
        }
    }

    handleNext() {
        if (this.hasNext) {
            this.currentPage += FIRST_PAGE;
        }
    }

    handlePreqinTab(event) {
        this.activePreqinTab = event.currentTarget.dataset.tab;
    }

    handleSectionToggle(event) {
        const { key } = event.currentTarget.dataset;
        this.expandedSections = { ...this.expandedSections, [key]: !this.expandedSections[key] };
    }
}
