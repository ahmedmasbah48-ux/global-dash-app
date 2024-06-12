import { useEffect, useState } from 'react'
import { KTSVG } from '../../../_metronic/helpers'
import { Link } from 'react-router-dom'
import { notify, TruncateText } from '@mbs-dev/react-helpers'
import { VariantProps, VariantUrlParamsProps } from '../../helpers/Props'
import { Loading } from '../../components/Loading/Loading'
import { useCategoriesContext } from '../../context/CategoriesContext'
import { HiOutlineRefresh } from 'react-icons/hi'
import { Pagination } from '@mui/material'
import { apiUrl, variantIconUrl, variantImgUrl } from '../../helpers/Helpers'
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios'
import useApiRequest from '@mbs-dev/api-request'
import LoadingScreen from '../../components/Loading/LoadingScreen'

const VariantList: React.FC = () => {

  const [variants, setVariants] = useState<VariantProps[]>([])
  const { apiRequest } = useApiRequest()
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingData, setIsLoadingData] = useState(false)
  const { categories } = useCategoriesContext()
  // const [marques, setMarques] = useState<MarqueProps[]>([])
  const storedUrl = localStorage.getItem('lastVarResponseUrl')
  const storedParams = localStorage.getItem('varParams')
  let urlParams: VariantUrlParamsProps
  if (storedParams) {
    urlParams = JSON.parse(storedParams)
  }



  // Pagination state
  const [isFilter, setIsFilter] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filterCurrentPage, setFilterCurrentPage] = useState(1)
  const [filterTotalPages, setFilterTotalPages] = useState(1)
  const [defaultPage, setDefaultPage] = useState(1)

  // Filter state
  const [selectedCategory, setSelectedCategory] = useState('')
  const [variantLabel, setVariantLabel] = useState('')
  const [variantReference, setVariantReference] = useState('')
  const [variantDisponibilite, setVariantDisponibilite] = useState('')
  const [variantMarque, setVariantMarque] = useState('')
  const [variantSubCategory, setVariantSubCategory] = useState('')
  const [inputFilter, setInputFilter] = useState(false)
  const [productTitle, setProductTitle] = useState('')

  const filterConditions =   productTitle !== '' 

  const stored = localStorage.getItem('storedVarPage')
  useEffect(() => {
    if (stored) {
      setCurrentPage(Number(stored))
    }
  }, [])


  const fetchData = async () => {
    try {
      setIsLoadingData(true)
      const response = await axios.get(`${apiUrl}/translates.jsonld`, {
        params: {
          page: currentPage,
          itemsPerPage: 10
        },
        headers: {
          Accept: 'application/ld+json'
        }
      })
      if (response.status === 200) {
        setVariants(response.data['hydra:member'])
        setTotalPages(Math.ceil(response.data['hydra:totalItems'] / 10))
        setIsLoadingData(false)
      } else {
        notify.frCustomeErrorNotify()
        setIsLoadingData(false)
      }
    } catch {
      notify.frCustomeErrorNotify()
      setIsLoadingData(false)
    }
  }

  const filterData = async () => {
    setIsFilter(true)
    setIsLoading(true)

    try {
      const config: AxiosRequestConfig = {
        url: `${apiUrl}/translates.jsonld`,
        params: {
          'product.title': productTitle || null,
          page: filterCurrentPage,
          itemsPerPage: 10
        },
        headers: {
          'Accept': 'application/ld+json',
        },
      }

      const filteredParams = Object.entries(config.params)
        .filter(([key, value]) => value !== null && value !== undefined)
        .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {})

      const response: AxiosResponse = await axios.get(config.url as string,
        {
          params: filteredParams,
          headers: config.headers,
        },
      )

      if (response.status === 200) {
        const requestUrl = `${config.url}?${new URLSearchParams(filteredParams).toString()}`
        localStorage.setItem('lastVarResponseUrl', requestUrl)
        localStorage.setItem('varParams', JSON.stringify(filteredParams))

        setIsLoading(false)
        setVariants(response.data['hydra:member'])
        setFilterTotalPages(Math.ceil(response.data['hydra:totalItems'] / 10))
      } else {
        notify.frCustomeErrorNotify()
        setIsLoading(false)
      }
    } catch {
      notify.frCustomeErrorNotify()
      setIsLoading(false)
    }
  }

  const DeleteVariant = async (variantId: number) => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/translates/${variantId}`,
        method: 'DELETE',
      })

      if (response.status === 204) {
        notify.deleteNotify('Translate')
        if (filterConditions) {
          filterData()
        } else {
          fetchData()
        }
      }
    } catch {
      notify.frCustomeErrorNotify()
    }
  }

  function handlePageChange(event: any, value: any) {
    setCurrentPage(value)
    localStorage.setItem('storedVarPage', String(value))
  }

  function handleFilterPageChange(event: any, value: any) {
    setFilterCurrentPage(value)
    localStorage.setItem('storedVarPage', String(value))
  }


  useEffect(() => {
    if (!storedUrl) {
      fetchData()
    }

  }, [currentPage])

  useEffect(() => {
    if (isFilter) {
      filterData()
    }
  }, [filterCurrentPage])

  useEffect(() => {
    if (filterConditions) {
      setInputFilter(true)
    }
  }, [variantMarque, variantLabel, productTitle, variantReference, variantDisponibilite, selectedCategory])

  const filterStoredData = async (url: string) => {
    setIsFilter(true)
    setIsLoading(true)
    if (urlParams['product.title']) {
      setVariantLabel(urlParams['product.title'])
    }
    if (urlParams.label) {
      setVariantLabel(urlParams.label)
    }
    if (urlParams.reference) {
      setVariantReference(urlParams.reference)
    }
    if (urlParams['product.marque']) {
      setVariantMarque(urlParams['product.marque'])
    }
    if (Number(urlParams['product.categorie']) > 10) {
      setVariantSubCategory(urlParams['product.categorie'])
    } else {
      setSelectedCategory(urlParams['product.categorie'])
    }
    if (urlParams.disponibilite) {
      setVariantDisponibilite(urlParams.disponibilite)
    }
    if (urlParams.page) {
      setFilterCurrentPage(urlParams.page)
    }

    try {
      const response = await axios.get(url, {
        headers: {
          Accept: 'application/ld+json'
        }
      })

      if (response.status === 200) {
        setIsLoading(false)
        setVariants(response.data['hydra:member'])
        setFilterTotalPages(Math.ceil(response.data['hydra:totalItems'] / 10))
      } else {
        notify.frCustomeErrorNotify()
        setIsLoading(false)
      }
    } catch {
      notify.frCustomeErrorNotify()
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (storedUrl) {
      filterStoredData(storedUrl)
    }
  }, [])

  const resetFilter = () => {
    setVariantLabel('')
    setProductTitle('')
    setVariantReference('')
    setVariantDisponibilite('')
    setVariantMarque('')
    setSelectedCategory('')
    setVariantSubCategory('')
    setIsFilter(false)
    setInputFilter(false)
    setCurrentPage(1)
    setFilterCurrentPage(1)
    localStorage.removeItem('storedVarPage')
    localStorage.removeItem('lastVarResponseUrl')
    localStorage.removeItem('varParams')
    setDefaultPage(1)
    fetchData()
  }


  return (

    <>
      {/* Start Filter Card */}
      <div className={`card mb-4 py-5`}>

        <div className='card-body py-3'>
          <div className="container">
            <div className="row justify-content-start align-items-center">

              <div className="col-md-6 col-lg-6 col-xl-4 col-12">
                <label className='col-lg-8 col-md-8 col-form-label fw-bold fs-6'>
                  Name Produit-en
                </label>
                <input
                  className="form-control "
                  type="text"
                  aria-label="Search"
                  placeholder='Nom de Produit-en'
                  value={productTitle}
                  onChange={(e) => setProductTitle(e.target.value)} />
              </div>

              {/* End Disponibilite */}

              <div className="reset-filter ">
                <div className="ico" onClick={resetFilter}>
                  <HiOutlineRefresh className='filter-icon sshadow' />
                </div>
              </div>

            </div>

            <div className="row justify-content-start align-items-center">
              <div className="col-md-6 col-lg-6 col-xl-2 col-12">
                {
                  !isLoading ?
                    <>
                      <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6 '>
                      </label>
                      <button className='btn btn-light-primary me-3 fw-bold mt-4' onClick={filterData} disabled={!inputFilter} >
                        <KTSVG path='/media/icons/duotune/general/gen031.svg' className='svg-icon-2' />
                        Filtrer
                      </button>

                    </>

                    :
                    <div className="me-3 mt-4 d-flex justify-content-start">
                      <Loading />
                    </div>
                }
              </div>
            </div>
          </div>
        </div>

      </div>
      {/* End Filter Card */}

      {isLoadingData ?
        <div className="card">
          <LoadingScreen />
        </div>
        :
        <div className={`card`}>
          <div className='card-header border-0 pt-5'>
            <h3 className='card-title align-items-start flex-column'>
              <span className='card-label fw-bold fs-3 mb-1'>Liste Des Produits-en</span>
            </h3>
            <div className='card-toolbar'>
              <Link to='/translate/add-translate' className='btn btn-sm btn-light-primary'>
                <KTSVG path='/media/icons/duotune/arrows/arr075.svg' className='svg-icon-2' />
                Nouveau Produit-en
              </Link>
            </div>
          </div>
          <div className='card-body py-3'>
            <div className='table-responsive'>
              <table className='table align-middle gs-0 gy-4'>
                <thead>
                  <tr className='fw-bold text-muted bg-light'>
                    <th className='min-w-100px'>title-en</th>
                    <th className='min-w-150px'>label-en</th>
                    <th className='min-w-200px'>subtitle-en</th>
                    <th className='min-w-100px'>supdescription-en</th>
                    <th className='min-w-100px text-end rounded-end pe-5'>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {variants.map((item) => {
                    return (
                      <tr key={item.id}>


                        <td>
                          <span className='text-dark  text-primary d-block mb-1 fs-6'>
                            {item.title}
                          </span>
                        </td>

                        <td>
                          <span className='text-dark  text-primary d-block mb-1 fs-6'>
                            {item.label}
                          </span>
                        </td>
                        <td>
                          <span className='text-dark  text-primary d-block mb-1 fs-6'>
                            <TruncateText text={item.subtitle} maxLength={200} />..
                          </span>
                        </td>
                        <td>
                          <span className='text-dark  text-primary d-block mb-1 fs-6'>
                            <TruncateText text={item.supdescription} maxLength={200} />..
                          </span>
                        </td>

                        <td className='text-end'>
                          <Link to={`/translate/update-translate/${item.id}`} className='btn btn-icon btn-light-primary btn-sm me-3'>
                            <i className='bi bi-pen-fill fs-4'></i>
                          </Link>
                          <button onClick={() => DeleteVariant(item.id)} className='btn btn-icon btn-light-danger btn-sm'>
                            <i className='bi bi-trash-fill fs-4'></i>
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {
            isFilter
              ? <Pagination
                count={filterTotalPages}
                page={filterCurrentPage}
                color='primary'
                onChange={handleFilterPageChange}
                className='d-flex justify-content-center'
              />
              :
              <Pagination
                count={totalPages}
                page={currentPage}
                color='primary'
                onChange={handlePageChange}
                className='d-flex justify-content-center'
              />
          }
        </div>
      }

      {/* Start Page Number */}
      <div className={`card mt-2 d-none`}>

        <div className='card-body p-1'>
          <div className="container">
            <div className="row justify-content-center align-items-center">

              <div className="col-4 money">
                <input
                  type="text"
                  placeholder='Numéro de page'
                  min={1}
                  defaultValue={defaultPage}
                  className='form-control form-control-lg form-control-dark'
                  onChange={(e) => {
                    const inputText = e.target.value
                    const numbersOnly = inputText.replace(/\D/g, '')
                    if (Number(numbersOnly) !== 0 && numbersOnly.length > 0 && Number(numbersOnly) <= Number(totalPages)) {
                      setCurrentPage(Number(numbersOnly))
                      if (isFilter) {
                        setFilterCurrentPage(Number(numbersOnly))
                      }
                      setDefaultPage(Number(numbersOnly))
                      localStorage.setItem('storedVarPage', numbersOnly)
                    }
                    e.target.value = numbersOnly
                  }} />
              </div>

            </div>
          </div>
        </div>

      </div>
      {/* End Page Number */}
    </>
  )
}

export default VariantList